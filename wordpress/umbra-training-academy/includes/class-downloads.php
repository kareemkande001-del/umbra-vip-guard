<?php
if (!defined('ABSPATH')) {
    exit;
}

class UMBRA_Downloads {
    public static function init(): void {
        add_action('admin_post_umbra_download_material', array(__CLASS__, 'handle_download'));
    }

    /**
     * Streams a real PDF study manual strictly AFTER verifying:
     * 1) Valid nonce and logged-in user
     * 2) Admin OR Paid student status
     * 3) Strict course ownership — student can ONLY download their registered course's PDF manual
     */
    public static function handle_download(): void {
        if (!is_user_logged_in()) {
            wp_die(esc_html__('Please sign in to download study materials.', 'umbra-training-academy'), 401);
        }

        $material_id = sanitize_key(wp_unslash($_GET['material_id'] ?? ''));
        if (!isset($_GET['_wpnonce']) || !wp_verify_nonce(sanitize_text_field(wp_unslash($_GET['_wpnonce'])), 'umbra_dl_' . $material_id)) {
            wp_die(esc_html__('Invalid download link. Please refresh the portal and try again.', 'umbra-training-academy'), 403);
        }

        $manual = null;
        if (current_user_can('manage_options')) {
            foreach (UMBRA_Courses::get_all_manuals() as $candidate) {
                if (($candidate['id'] ?? '') === $material_id) {
                    $manual = $candidate;
                    break;
                }
            }
        } else {
            $student = UMBRA_Enrollment::get_student_by_user(get_current_user_id());
            if (!$student) {
                wp_die(esc_html__('No student enrollment found for your account.', 'umbra-training-academy'), 403);
            }
            if ($student->payment_status !== 'Paid') {
                wp_die(esc_html__('Course payment must be verified before downloading study materials.', 'umbra-training-academy'), 403);
            }
            $manual = UMBRA_Courses::get_manual_for_track_by_id($student->programme_track, $material_id);
        }

        if (!$manual) {
            wp_die(esc_html__('Access denied. You may only download study materials for the course you registered for.', 'umbra-training-academy'), 403);
        }

        $filename = 'UMBRA-' . sanitize_file_name((string) $manual['code']) . '-' . sanitize_file_name((string) $manual['id']) . '.pdf';
        $pdf_path = UMBRA_ACADEMY_DIR . 'data/pdfs/' . $filename;

        if (!file_exists($pdf_path)) {
            wp_die(esc_html__('PDF study manual not found on server.', 'umbra-training-academy'), 404);
        }

        nocache_headers();
        header('Content-Type: application/pdf');
        header('Content-Disposition: attachment; filename="' . $filename . '"');
        header('Content-Length: ' . filesize($pdf_path));
        readfile($pdf_path); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_readfile
        exit;
    }

    public static function get_download_url(string $material_id): string {
        return wp_nonce_url(
            add_query_arg(
                array(
                    'action'      => 'umbra_download_material',
                    'material_id' => $material_id,
                ),
                admin_url('admin-post.php')
            ),
            'umbra_dl_' . $material_id
        );
    }
}
