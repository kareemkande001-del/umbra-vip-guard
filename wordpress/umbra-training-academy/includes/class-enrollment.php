<?php
if (!defined('ABSPATH')) {
    exit;
}

class UMBRA_Enrollment {
    public static function init(): void {
        add_action('admin_post_nopriv_umbra_student_register', array(__CLASS__, 'handle_registration'));
        add_action('admin_post_umbra_student_register', array(__CLASS__, 'handle_registration'));
        add_action('admin_post_umbra_submit_payment', array(__CLASS__, 'handle_payment_submission'));
        add_action('admin_post_umbra_submit_assessment', array(__CLASS__, 'handle_assessment_submission'));
    }

    public static function get_student_by_user(int $user_id): ?object {
        global $wpdb;
        $table = $wpdb->prefix . 'umbra_students';
        $row = $wpdb->get_row($wpdb->prepare("SELECT * FROM $table WHERE wp_user_id = %d LIMIT 1", $user_id));
        return $row ?: null;
    }

    public static function handle_registration(): void {
        if (!isset($_POST['umbra_reg_nonce']) || !wp_verify_nonce(sanitize_text_field(wp_unslash($_POST['umbra_reg_nonce'])), 'umbra_register')) {
            wp_die(esc_html__('Security verification failed. Please go back and try again.', 'umbra-training-academy'), 403);
        }

        $redirect = wp_get_referer() ?: home_url('/training-academy/');

        $full_name = sanitize_text_field(wp_unslash($_POST['full_name'] ?? ''));
        $email     = sanitize_email(wp_unslash($_POST['email'] ?? ''));
        $phone     = sanitize_text_field(wp_unslash($_POST['phone'] ?? ''));
        $password  = (string) ($_POST['password'] ?? '');
        $track     = sanitize_text_field(wp_unslash($_POST['programme_track'] ?? ''));

        $course_meta = UMBRA_Courses::get_course_meta($track);
        if ($full_name === '' || !is_email($email) || $phone === '' || strlen($password) < 8 || !$course_meta) {
            wp_safe_redirect(add_query_arg('umbra_err', rawurlencode('Please complete all required fields with a valid course and password (8+ characters).'), $redirect));
            exit;
        }

        if (email_exists($email)) {
            wp_safe_redirect(add_query_arg('umbra_err', rawurlencode('An account with this email already exists. Please log in instead.'), $redirect));
            exit;
        }

        // Validate and upload required passport photograph
        $passport_url = '';
        if (!empty($_FILES['passport_photo']['name'])) {
            $allowed = array('jpg|jpeg|jpe' => 'image/jpeg', 'png' => 'image/png', 'webp' => 'image/webp');
            $file_size = (int) ($_FILES['passport_photo']['size'] ?? 0);
            if ($file_size > 2 * 1024 * 1024) {
                wp_safe_redirect(add_query_arg('umbra_err', rawurlencode('Passport photo must be smaller than 2 MB.'), $redirect));
                exit;
            }
            require_once ABSPATH . 'wp-admin/includes/file.php';
            $upload = wp_handle_upload($_FILES['passport_photo'], array('test_form' => false, 'mimes' => $allowed));
            if (isset($upload['error'])) {
                wp_safe_redirect(add_query_arg('umbra_err', rawurlencode('Passport upload failed: ' . $upload['error']), $redirect));
                exit;
            }
            $passport_url = esc_url_raw($upload['url']);
        } else {
            wp_safe_redirect(add_query_arg('umbra_err', rawurlencode('A passport photograph is required upon registration.'), $redirect));
            exit;
        }

        $username = sanitize_user(current(explode('@', $email)) . '_' . wp_rand(100, 999), true);
        $user_id = wp_create_user($username, $password, $email);
        if (is_wp_error($user_id)) {
            wp_safe_redirect(add_query_arg('umbra_err', rawurlencode($user_id->get_error_message()), $redirect));
            exit;
        }

        $user = new WP_User($user_id);
        $user->set_role('umbra_student');
        wp_update_user(array('ID' => $user_id, 'display_name' => $full_name));

        global $wpdb;
        $student_code = 'UMB-' . gmdate('Y') . '-' . strtoupper(substr(wp_generate_password(5, false, false), 0, 5));

        $wpdb->insert($wpdb->prefix . 'umbra_students', array(
            'wp_user_id'       => $user_id,
            'student_code'     => $student_code,
            'full_name'        => $full_name,
            'email'            => $email,
            'phone'            => $phone,
            'programme_track'  => $track,
            'duration_weeks'   => $course_meta['duration_weeks'],
            'duration_label'   => $course_meta['duration_label'],
            'course_fee_naira' => $course_meta['fee'], // strictly server-enforced
            'cohort'           => gmdate('F Y') . ' Intake',
            'passport_url'     => $passport_url,
            'payment_status'   => 'Pending Payment',
        ));

        $student_id = (int) $wpdb->insert_id;

        // Seed starter modules
        $modules = array(
            array('UMB-M1', 'Core Ethics, Legal Authority & Situational Awareness'),
            array('UMB-M2', 'Specialist Field Doctrine & Technical Drills'),
            array('UMB-M3', 'Scenario Exercises & Incident Escalation'),
            array('UMB-M4', 'Practical Evaluation & Certification Readiness'),
        );
        foreach ($modules as $mod) {
            $wpdb->insert($wpdb->prefix . 'umbra_modules', array(
                'student_id'  => $student_id,
                'module_code' => $mod[0],
                'title'       => $mod[1],
                'status'      => 'Pending',
            ));
        }

        wp_set_current_user($user_id);
        wp_set_auth_cookie($user_id);

        wp_safe_redirect(add_query_arg('umbra_ok', rawurlencode('Registration complete. Submit your course payment reference below to unlock your portal and study materials.'), $redirect));
        exit;
    }

    public static function handle_payment_submission(): void {
        if (!is_user_logged_in()) {
            wp_die(esc_html__('Please sign in first.', 'umbra-training-academy'), 401);
        }
        if (!isset($_POST['umbra_pay_nonce']) || !wp_verify_nonce(sanitize_text_field(wp_unslash($_POST['umbra_pay_nonce'])), 'umbra_payment')) {
            wp_die(esc_html__('Security verification failed.', 'umbra-training-academy'), 403);
        }

        $redirect = wp_get_referer() ?: home_url('/training-academy/');
        $student = self::get_student_by_user(get_current_user_id());
        if (!$student) {
            wp_safe_redirect(add_query_arg('umbra_err', rawurlencode('Student record not found.'), $redirect));
            exit;
        }
        if ($student->payment_status === 'Paid') {
            wp_safe_redirect(add_query_arg('umbra_ok', rawurlencode('Payment is already verified.'), $redirect));
            exit;
        }

        $method = sanitize_text_field(wp_unslash($_POST['payment_method'] ?? 'Bank Transfer'));
        $reference = sanitize_text_field(wp_unslash($_POST['payment_reference'] ?? ''));
        if ($reference === '') {
            wp_safe_redirect(add_query_arg('umbra_err', rawurlencode('Please enter your payment transfer reference.'), $redirect));
            exit;
        }

        $receipt_url = $student->payment_receipt_url;
        if (!empty($_FILES['payment_receipt']['name'])) {
            require_once ABSPATH . 'wp-admin/includes/file.php';
            $allowed = array(
                'jpg|jpeg|jpe' => 'image/jpeg',
                'png'          => 'image/png',
                'pdf'          => 'application/pdf',
            );
            $upload = wp_handle_upload($_FILES['payment_receipt'], array('test_form' => false, 'mimes' => $allowed));
            if (!isset($upload['error'])) {
                $receipt_url = esc_url_raw($upload['url']);
            }
        }

        global $wpdb;
        $wpdb->update(
            $wpdb->prefix . 'umbra_students',
            array(
                'payment_status'      => 'Awaiting Verification',
                'payment_method'      => $method,
                'payment_reference'   => $reference,
                'payment_receipt_url' => $receipt_url,
            ),
            array('id' => $student->id)
        );

        wp_safe_redirect(add_query_arg('umbra_ok', rawurlencode('Payment proof submitted. Access unlocks once an administrator verifies your payment.'), $redirect));
        exit;
    }

    public static function handle_assessment_submission(): void {
        if (!is_user_logged_in()) {
            wp_die(esc_html__('Please sign in first.', 'umbra-training-academy'), 401);
        }
        if (!isset($_POST['umbra_asg_nonce']) || !wp_verify_nonce(sanitize_text_field(wp_unslash($_POST['umbra_asg_nonce'])), 'umbra_assessment')) {
            wp_die(esc_html__('Security verification failed.', 'umbra-training-academy'), 403);
        }

        $redirect = wp_get_referer() ?: home_url('/training-academy/');
        $student = self::get_student_by_user(get_current_user_id());
        if (!$student || $student->payment_status !== 'Paid') {
            wp_safe_redirect(add_query_arg('umbra_err', rawurlencode('Verified course payment is required before submitting assessments.'), $redirect));
            exit;
        }

        $type = sanitize_text_field(wp_unslash($_POST['assessment_type'] ?? 'Assignment'));
        $code = sanitize_text_field(wp_unslash($_POST['assessment_code'] ?? 'ASG-1'));
        $text = sanitize_textarea_field(wp_unslash($_POST['submission_text'] ?? ''));
        $url  = esc_url_raw(wp_unslash($_POST['submission_url'] ?? ''));

        if ($text === '') {
            wp_safe_redirect(add_query_arg('umbra_err', rawurlencode('Please enter your assessment response before submitting.'), $redirect));
            exit;
        }

        global $wpdb;
        $wpdb->insert($wpdb->prefix . 'umbra_assessments', array(
            'student_id'      => $student->id,
            'assessment_type' => $type,
            'assessment_code' => $code,
            'submission_text' => $text,
            'submission_url'  => $url,
            'status'          => 'Submitted',
        ));

        wp_safe_redirect(add_query_arg('umbra_ok', rawurlencode($type . ' submitted for administrator grading.'), $redirect));
        exit;
    }
}
