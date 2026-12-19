<?php
/**
 * Plugin Name: UMBRA Training Academy & Security Store
 * Plugin URI: https://umbravipsecurity.example
 * Description: Complete backend system for UMBRA VIP SECURITY SERVICES LIMITED: Student registration with passport upload, course fee verification gate, locked enrolled-course access, downloadable course-only study manuals, assignments & final exams, Student ID Cards, admin-approved certificates, Security Equipment Store, and WordPress Admin console.
 * Version: 1.0.0
 * Author: UMBRA VIP SECURITY SERVICES LIMITED
 * Author URI: https://umbravipsecurity.example
 * Requires at least: 6.0
 * Requires PHP: 8.0
 * License: Proprietary
 * Text Domain: umbra-training-academy
 */

if (!defined('ABSPATH')) {
    exit;
}

define('UMBRA_ACADEMY_VERSION', '1.0.0');
define('UMBRA_ACADEMY_DIR', plugin_dir_path(__FILE__));
define('UMBRA_ACADEMY_URL', plugin_dir_url(__FILE__));

require_once UMBRA_ACADEMY_DIR . 'includes/class-courses.php';
require_once UMBRA_ACADEMY_DIR . 'includes/class-enrollment.php';
require_once UMBRA_ACADEMY_DIR . 'includes/class-downloads.php';
require_once UMBRA_ACADEMY_DIR . 'includes/class-admin.php';
require_once UMBRA_ACADEMY_DIR . 'includes/class-shortcodes.php';
require_once UMBRA_ACADEMY_DIR . 'includes/class-rest-api.php';

/**
 * Create database tables and student role on plugin activation.
 */
function umbra_academy_activate(): void {
    global $wpdb;
    $charset = $wpdb->get_charset_collate();
    require_once ABSPATH . 'wp-admin/includes/upgrade.php';

    $students_table = $wpdb->prefix . 'umbra_students';
    $sql_students = "CREATE TABLE $students_table (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
        wp_user_id BIGINT UNSIGNED NOT NULL,
        student_code VARCHAR(32) NOT NULL,
        full_name VARCHAR(160) NOT NULL,
        email VARCHAR(160) NOT NULL,
        phone VARCHAR(40) NOT NULL,
        programme_track VARCHAR(160) NOT NULL,
        duration_weeks INT UNSIGNED NOT NULL DEFAULT 4,
        duration_label VARCHAR(40) NOT NULL DEFAULT '4 Weeks',
        course_fee_naira INT UNSIGNED NOT NULL DEFAULT 95000,
        cohort VARCHAR(60) NOT NULL DEFAULT 'Current Cohort',
        passport_url TEXT NULL,
        payment_status VARCHAR(40) NOT NULL DEFAULT 'Pending Payment',
        payment_method VARCHAR(60) NULL,
        payment_reference VARCHAR(120) NULL,
        payment_receipt_url TEXT NULL,
        status VARCHAR(40) NOT NULL DEFAULT 'Active',
        certificate_approved TINYINT(1) NOT NULL DEFAULT 0,
        certificate_code VARCHAR(64) NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE KEY wp_user_id (wp_user_id),
        UNIQUE KEY student_code (student_code),
        KEY email (email)
    ) $charset;";

    $modules_table = $wpdb->prefix . 'umbra_modules';
    $sql_modules = "CREATE TABLE $modules_table (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
        student_id BIGINT UNSIGNED NOT NULL,
        module_code VARCHAR(32) NOT NULL,
        title VARCHAR(180) NOT NULL,
        status VARCHAR(32) NOT NULL DEFAULT 'Pending',
        reflection TEXT NULL,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        KEY student_id (student_id)
    ) $charset;";

    $assessments_table = $wpdb->prefix . 'umbra_assessments';
    $sql_assessments = "CREATE TABLE $assessments_table (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
        student_id BIGINT UNSIGNED NOT NULL,
        assessment_type VARCHAR(32) NOT NULL,
        assessment_code VARCHAR(40) NOT NULL,
        submission_text LONGTEXT NOT NULL,
        submission_url TEXT NULL,
        score INT UNSIGNED NULL,
        feedback TEXT NULL,
        status VARCHAR(32) NOT NULL DEFAULT 'Submitted',
        submitted_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        KEY student_id (student_id)
    ) $charset;";

    $orders_table = $wpdb->prefix . 'umbra_store_orders';
    $sql_orders = "CREATE TABLE $orders_table (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
        order_ref VARCHAR(40) NOT NULL,
        full_name VARCHAR(160) NOT NULL,
        email VARCHAR(160) NOT NULL,
        phone VARCHAR(40) NOT NULL,
        buyer_type VARCHAR(60) NOT NULL,
        delivery_method VARCHAR(80) NOT NULL,
        delivery_address TEXT NULL,
        items_json LONGTEXT NOT NULL,
        total_naira INT UNSIGNED NOT NULL DEFAULT 0,
        status VARCHAR(60) NOT NULL DEFAULT 'Awaiting Payment & Confirmation',
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE KEY order_ref (order_ref)
    ) $charset;";

    dbDelta($sql_students);
    dbDelta($sql_modules);
    dbDelta($sql_assessments);
    dbDelta($sql_orders);

    if (!get_role('umbra_student')) {
        add_role('umbra_student', __('UMBRA Academy Student', 'umbra-training-academy'), array(
            'read' => true,
        ));
    }

    if (!get_option('umbra_academy_settings')) {
        update_option('umbra_academy_settings', array(
            'bank_name'       => '[Insert Verified Corporate Bank Name]',
            'account_name'    => 'UMBRA VIP SECURITY SERVICES LIMITED',
            'account_number'  => '[Insert Verified Account Number]',
            'contact_phone'   => '08053744779',
            'contact_email'   => 'umbravipsecurity@gmail.com',
            'office_address'  => 'Area 10, Garki, Abuja, Federal Capital Territory, Nigeria',
            'formspree_url'   => 'https://formspree.io/f/mwlbngop',
        ));
    }

    flush_rewrite_rules();
}
register_activation_hook(__FILE__, 'umbra_academy_activate');

function umbra_academy_enqueue_assets(): void {
    wp_enqueue_style(
        'umbra-academy-css',
        UMBRA_ACADEMY_URL . 'assets/css/academy.css',
        array(),
        UMBRA_ACADEMY_VERSION
    );
    wp_enqueue_script(
        'umbra-academy-js',
        UMBRA_ACADEMY_URL . 'assets/js/academy.js',
        array(),
        UMBRA_ACADEMY_VERSION,
        true
    );
    wp_localize_script('umbra-academy-js', 'UmbraAcademyConfig', array(
        'restUrl'    => esc_url_raw(rest_url('umbra-academy/v1')),
        'nonce'      => wp_create_nonce('wp_rest'),
        'courses'    => UMBRA_Courses::get_courses(),
        'products'   => UMBRA_Courses::get_store_products(),
    ));
}
add_action('wp_enqueue_scripts', 'umbra_academy_enqueue_assets');

UMBRA_Enrollment::init();
UMBRA_Downloads::init();
UMBRA_Admin::init();
UMBRA_Shortcodes::init();
UMBRA_REST_API::init();
