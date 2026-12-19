<?php
/**
 * UMBRA VIP Security Theme Functions
 *
 * @package UmbraVipSecurity
 */

if (!defined('ABSPATH')) {
    exit;
}

define('UMBRA_THEME_VERSION', '1.0.0');

function umbra_theme_setup(): void {
    add_theme_support('title-tag');
    add_theme_support('post-thumbnails');
    add_theme_support('html5', array('search-form', 'comment-form', 'comment-list', 'gallery', 'caption', 'style', 'script'));
    add_theme_support('custom-logo', array(
        'height'      => 96,
        'width'       => 80,
        'flex-height' => true,
        'flex-width'  => true,
    ));

    register_nav_menus(array(
        'primary'         => __('Primary Navigation', 'umbra-vip-security'),
        'footer_quick'    => __('Footer Quick Links', 'umbra-vip-security'),
        'footer_services' => __('Footer Services Links', 'umbra-vip-security'),
    ));
}
add_action('after_setup_theme', 'umbra_theme_setup');

function umbra_theme_enqueue_assets(): void {
    wp_enqueue_style(
        'umbra-google-fonts',
        'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@500;600;700;800&family=Public+Sans:wght@400;500;600;700&display=swap',
        array(),
        null
    );

    wp_enqueue_style(
        'umbra-vip-style',
        get_stylesheet_uri(),
        array('umbra-google-fonts'),
        UMBRA_THEME_VERSION
    );

    wp_enqueue_script(
        'umbra-vip-script',
        get_template_directory_uri() . '/assets/js/theme.js',
        array(),
        UMBRA_THEME_VERSION,
        true
    );
}
add_action('wp_enqueue_scripts', 'umbra_theme_enqueue_assets');

/**
 * Theme Customizer settings for company contact details and Formspree endpoint.
 */
function umbra_theme_customize_register(WP_Customize_Manager $wp_customize): void {
    $wp_customize->add_section('umbra_company_settings', array(
        'title'    => __('UMBRA Company Details', 'umbra-vip-security'),
        'priority' => 30,
    ));

    $fields = array(
        'umbra_phone'       => array('Phone Display', '08053744779'),
        'umbra_phone_intl'  => array('Phone International', '+2348053744779'),
        'umbra_email'       => array('Email Address', 'umbravipsecurity@gmail.com'),
        'umbra_address'     => array('Headquarters Address', 'Area 10, Garki, Abuja, Federal Capital Territory, Nigeria'),
        'umbra_whatsapp'    => array('WhatsApp URL', 'https://wa.me/2348053744779'),
        'umbra_formspree'   => array('Formspree Assessment Endpoint', 'https://formspree.io/f/mwlbngop'),
    );

    foreach ($fields as $key => $meta) {
        $wp_customize->add_setting($key, array(
            'default'           => $meta[1],
            'sanitize_callback' => 'sanitize_text_field',
        ));
        $wp_customize->add_control($key, array(
            'label'   => $meta[0],
            'section' => 'umbra_company_settings',
            'type'    => 'text',
        ));
    }
}
add_action('customize_register', 'umbra_theme_customize_register');

function umbra_company_info(string $key): string {
    $defaults = array(
        'phone'      => '08053744779',
        'phone_intl' => '+2348053744779',
        'email'      => 'umbravipsecurity@gmail.com',
        'address'    => 'Area 10, Garki, Abuja, Federal Capital Territory, Nigeria',
        'whatsapp'   => 'https://wa.me/2348053744779',
        'formspree'  => 'https://formspree.io/f/mwlbngop',
    );
    $val = get_theme_mod('umbra_' . $key, $defaults[$key] ?? '');
    return is_string($val) && $val !== '' ? $val : ($defaults[$key] ?? '');
}

/**
 * Authoritative list of the 10 corporate security departments.
 */
function umbra_get_departments(): array {
    return array(
        array(
            'slug'     => 'physical-security',
            'name'     => 'Physical Security & Manned Guarding',
            'short'    => 'Physical Security',
            'sector'   => 'corporate',
            'summary'  => 'Disciplined access control, visitor screening, perimeter patrol, gatehouse logging, and incident response for corporate and residential premises.',
        ),
        array(
            'slug'     => 'electronic-security',
            'name'     => 'Electronic Security & Monitoring',
            'short'    => 'Electronic Security',
            'sector'   => 'digital',
            'summary'  => 'CCTV surveillance, biometric access control, intrusion alarms, and structured control-room monitoring procedures.',
        ),
        array(
            'slug'     => 'executive-protection',
            'name'     => 'Executive Protection (VIP Close Protection)',
            'short'    => 'Executive Protection',
            'sector'   => 'vip',
            'summary'  => 'Low-profile close protection officers, venue advance work, protective formations, and emergency extraction for principals.',
        ),
        array(
            'slug'     => 'escort-security',
            'name'     => 'Escort Security & Journey Management',
            'short'    => 'Escort Security',
            'sector'   => 'vip',
            'summary'  => 'Route reconnaissance, convoy coordination, real-time journey tracking, and secure airport-to-venue transfers.',
        ),
        array(
            'slug'     => 'investigative-services',
            'name'     => 'Investigative & Risk Intelligence Services',
            'short'    => 'Investigative Services',
            'sector'   => 'digital',
            'summary'  => 'Discreet due diligence, background verification, internal fact-finding, and executive risk advisory briefs.',
        ),
        array(
            'slug'     => 'cybersecurity',
            'name'     => 'Cybersecurity & Digital Protection',
            'short'    => 'Cybersecurity',
            'sector'   => 'digital',
            'summary'  => 'Cyber hygiene assessments, phishing awareness, control-room network protection, and hybrid incident escalation.',
        ),
        array(
            'slug'     => 'place-of-worship-security',
            'name'     => 'Place of Worship Security',
            'short'    => 'Place of Worship Security',
            'sector'   => 'worship',
            'summary'  => 'Welcoming congregation safety, entry screening, car-park marshalling, and emergency evacuation coordination for churches and mosques.',
        ),
        array(
            'slug'     => 'event-security',
            'name'     => 'Event Security (Bouncers)',
            'short'    => 'Event Security (Bouncers)',
            'sector'   => 'corporate',
            'summary'  => 'Disciplined venue bouncers, queue management, VIP zone enforcement, bag screening, and calm verbal de-escalation.',
        ),
        array(
            'slug'     => 'diplomatic-protocol',
            'name'     => 'Diplomatic Protocol',
            'short'    => 'Diplomatic Protocol',
            'sector'   => 'vip',
            'summary'  => 'Dignitary precedence, embassy reception etiquette, staggered motorcade choreography, and private holding-suite management.',
        ),
        array(
            'slug'     => 'institutions',
            'name'     => 'Institutions',
            'short'    => 'Institutions',
            'sector'   => 'institutions',
            'summary'  => 'Campus, school, hospital, bank, and government facility guarding with tailored emergency readiness procedures.',
        ),
    );
}

function umbra_logo_url(): string {
    if (has_custom_logo()) {
        $logo_id = get_theme_mod('custom_logo');
        $src = wp_get_attachment_image_url($logo_id, 'full');
        if ($src) {
            return $src;
        }
    }
    return get_template_directory_uri() . '/assets/images/umbra-logo-transparent.png';
}

/**
 * Automatically create core WordPress pages on theme activation if they do not exist.
 */
function umbra_create_default_pages(): void {
    $pages = array(
        'services'           => array('Our Services', 'page-services.php', ''),
        'about'              => array('About Us', 'page-about.php', ''),
        'martial-arts'       => array('Martial Arts', 'page-martial-arts.php', ''),
        'store'              => array('Security Store', 'page-store.php', '[umbra_security_store]'),
        'training-academy'   => array('Training Academy', 'page-portal.php', '[umbra_academy_portal]'),
        'careers'            => array('Careers', 'page-careers.php', ''),
        'recruitment'        => array('Recruitment', 'page-recruitment.php', ''),
        'request-assessment' => array('Request Assessment', 'page-assessment.php', ''),
        'contact'            => array('Contact Us', 'page-contact.php', ''),
    );

    foreach ($pages as $slug => $meta) {
        $existing = get_page_by_path($slug);
        if (!$existing) {
            $page_id = wp_insert_post(array(
                'post_title'   => $meta[0],
                'post_name'    => $slug,
                'post_status'  => 'publish',
                'post_type'    => 'page',
                'post_content' => $meta[2],
            ));
            if ($page_id && !is_wp_error($page_id) && $meta[1] !== '') {
                update_post_meta($page_id, '_wp_page_template', $meta[1]);
            }
        }
    }
}
add_action('after_switch_theme', 'umbra_create_default_pages');
