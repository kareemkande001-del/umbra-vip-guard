<?php
if (!defined('ABSPATH')) {
    exit;
}

class UMBRA_REST_API {
    public static function init(): void {
        add_action('rest_api_init', array(__CLASS__, 'register_routes'));
    }

    public static function register_routes(): void {
        register_rest_route('umbra-academy/v1', '/courses', array(
            'methods'             => 'GET',
            'callback'            => function () {
                return rest_ensure_response(UMBRA_Courses::get_courses());
            },
            'permission_callback' => '__return_true',
        ));

        register_rest_route('umbra-academy/v1', '/store', array(
            'methods'             => 'GET',
            'callback'            => function () {
                return rest_ensure_response(UMBRA_Courses::get_store_products());
            },
            'permission_callback' => '__return_true',
        ));

        register_rest_route('umbra-academy/v1', '/store/order', array(
            'methods'             => 'POST',
            'callback'            => array(__CLASS__, 'create_store_order'),
            'permission_callback' => '__return_true',
        ));

        register_rest_route('umbra-academy/v1', '/student/me', array(
            'methods'             => 'GET',
            'callback'            => array(__CLASS__, 'get_student_me'),
            'permission_callback' => function () {
                return is_user_logged_in();
            },
        ));
    }

    public static function get_student_me(): WP_REST_Response {
        $student = UMBRA_Enrollment::get_student_by_user(get_current_user_id());
        if (!$student) {
            return new WP_REST_Response(array('error' => 'Not enrolled.'), 404);
        }
        $materials = $student->payment_status === 'Paid'
            ? UMBRA_Courses::get_materials_for_track($student->programme_track)
            : array();

        return rest_ensure_response(array(
            'studentCode'    => $student->student_code,
            'fullName'       => $student->full_name,
            'programmeTrack' => $student->programme_track,
            'durationLabel'  => $student->duration_label,
            'paymentStatus'  => $student->payment_status,
            'materials'      => $materials,
        ));
    }

    public static function create_store_order(WP_REST_Request $request): WP_REST_Response {
        $body = $request->get_json_params();
        $full_name = sanitize_text_field($body['full_name'] ?? '');
        $email = sanitize_email($body['email'] ?? '');
        $phone = sanitize_text_field($body['phone'] ?? '');
        $buyer_type = sanitize_text_field($body['buyer_type'] ?? 'General Public');
        $delivery = sanitize_text_field($body['delivery_method'] ?? 'Pickup at Abuja HQ (Area 10, Garki)');
        $address = sanitize_text_field($body['delivery_address'] ?? '');
        $requested_items = isset($body['items']) && is_array($body['items']) ? $body['items'] : array();

        if ($full_name === '' || !is_email($email) || $phone === '' || empty($requested_items)) {
            return new WP_REST_Response(array('error' => 'Complete buyer details and add at least one item.'), 400);
        }

        // Strict server-side pricing lookup (ignores any client-sent prices)
        $catalog = array();
        foreach (UMBRA_Courses::get_store_products() as $p) {
            $catalog[$p['sku']] = $p;
        }

        $computed = array();
        $total = 0;
        foreach ($requested_items as $req_item) {
            $sku = sanitize_text_field($req_item['sku'] ?? '');
            $qty = max(1, min(50, (int) ($req_item['quantity'] ?? 1)));
            if (!isset($catalog[$sku])) {
                continue;
            }
            $unit = (int) $catalog[$sku]['price_naira'];
            $line_total = $unit * $qty;
            $total += $line_total;
            $computed[] = array(
                'sku'        => $sku,
                'name'       => $catalog[$sku]['name'],
                'quantity'   => $qty,
                'unit_price' => $unit,
                'line_total' => $line_total,
            );
        }

        if (empty($computed)) {
            return new WP_REST_Response(array('error' => 'No valid store items provided.'), 400);
        }

        global $wpdb;
        $order_ref = 'UMB-STR-' . gmdate('Ymd') . '-' . strtoupper(substr(wp_generate_password(5, false, false), 0, 5));
        $wpdb->insert($wpdb->prefix . 'umbra_store_orders', array(
            'order_ref'        => $order_ref,
            'full_name'        => $full_name,
            'email'            => $email,
            'phone'            => $phone,
            'buyer_type'       => $buyer_type,
            'delivery_method'  => $delivery,
            'delivery_address' => $address,
            'items_json'       => wp_json_encode($computed),
            'total_naira'      => $total,
        ));

        return new WP_REST_Response(array(
            'success'    => true,
            'orderRef'   => $order_ref,
            'totalNaira' => $total,
            'items'      => $computed,
            'message'    => 'Order logged. Our Abuja desk will confirm payment and dispatch details.',
        ), 201);
    }
}
