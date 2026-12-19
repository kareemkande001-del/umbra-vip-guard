<?php
if (!defined('ABSPATH')) {
    exit;
}

class UMBRA_Courses {
    /**
     * Authoritative catalog of all 11 active Training Academy courses
     * with exact per-course durations and Naira tuition fees.
     */
    public static function get_courses(): array {
        return array(
            'Physical Security & Manned Guarding' => array(
                'fee'            => 75000,
                'duration_weeks' => 4,
                'duration_label' => '4 Weeks',
            ),
            'Executive Protection & VIP Close Protection' => array(
                'fee'            => 150000,
                'duration_weeks' => 6,
                'duration_label' => '6 Weeks',
            ),
            'Electronic Security & Control Room Operations' => array(
                'fee'            => 110000,
                'duration_weeks' => 4,
                'duration_label' => '4 Weeks',
            ),
            'Investigative & Risk Intelligence' => array(
                'fee'            => 120000,
                'duration_weeks' => 4,
                'duration_label' => '4 Weeks',
            ),
            'Cybersecurity Fundamentals for Security Officers' => array(
                'fee'            => 130000,
                'duration_weeks' => 6,
                'duration_label' => '6 Weeks',
            ),
            'Event Security (Bouncers) & Crowd Management' => array(
                'fee'            => 95000,
                'duration_weeks' => 2,
                'duration_label' => '2 Weeks',
            ),
            'Diplomatic Protocol & VIP Reception' => array(
                'fee'            => 125000,
                'duration_weeks' => 3,
                'duration_label' => '3 Weeks',
            ),
            'Unarmed Combat Training' => array(
                'fee'            => 110000,
                'duration_weeks' => 2,
                'duration_label' => '2 Weeks',
            ),
            'Obstacle Training' => array(
                'fee'            => 95000,
                'duration_weeks' => 1,
                'duration_label' => '1 Week (5 Days)',
            ),
            'First Aid Training' => array(
                'fee'            => 80000,
                'duration_weeks' => 1,
                'duration_label' => '3 Days',
            ),
            'Fire Training' => array(
                'fee'            => 85000,
                'duration_weeks' => 1,
                'duration_label' => '3 Days',
            ),
        );
    }

    public static function get_course_meta(string $track): ?array {
        $courses = self::get_courses();
        return $courses[$track] ?? null;
    }

    public static function get_all_manuals(): array {
        $path = UMBRA_ACADEMY_DIR . 'data/study-manuals.json';
        if (!file_exists($path)) {
            return array();
        }
        $raw = file_get_contents($path);
        $decoded = json_decode((string) $raw, true);
        return is_array($decoded) ? $decoded : array();
    }

    /**
     * Strictly returns ONLY the study manual(s) assigned to the student's registered course.
     */
    public static function get_materials_for_track(string $track): array {
        $normalized = strtolower(trim($track));
        if ($normalized === '') {
            return array();
        }
        $result = array();
        foreach (self::get_all_manuals() as $manual) {
            $allowed_tracks = isset($manual['courseTracks']) && is_array($manual['courseTracks'])
                ? $manual['courseTracks']
                : array();
            foreach ($allowed_tracks as $allowed) {
                if (strtolower(trim((string) $allowed)) === $normalized) {
                    $result[] = $manual;
                    break;
                }
            }
        }
        return $result;
    }

    public static function get_manual_for_track_by_id(string $track, string $material_id): ?array {
        foreach (self::get_materials_for_track($track) as $manual) {
            if (($manual['id'] ?? '') === $material_id) {
                return $manual;
            }
        }
        return null;
    }

    /**
     * Authoritative Security Store catalog mirrored with server-enforced Naira prices.
     */
    public static function get_store_products(): array {
        return array(
            array(
                'sku'         => 'UMB-CAM-01',
                'name'        => 'Body-Worn HD Night-Vision Camera',
                'category'    => 'Surveillance & Access',
                'price_naira' => 85000,
                'description' => 'Rugged wearable patrol recorder engineered for incident documentation, shift accountability, and low-light evidence capture.',
                'specs'       => array('1080p HD + IR night vision', '10-hour battery life', 'IP66 weather-sealed chassis'),
            ),
            array(
                'sku'         => 'UMB-RAD-02',
                'name'        => 'Encrypted Two-Way Tactical Radio Pair',
                'category'    => 'Comms & Patrol',
                'price_naira' => 120000,
                'description' => 'Matched long-range UHF transceiver pair with covert acoustic earpiece and rapid desk dock for reliable multi-post team coordination.',
                'specs'       => array('16 encrypted voice channels', 'Dual drop-in charging dock', 'Acoustic earpiece included'),
            ),
            array(
                'sku'         => 'UMB-CCT-03',
                'name'        => '4K IP Dome & Bullet CCTV Surveillance Kit',
                'category'    => 'Surveillance & Access',
                'price_naira' => 195000,
                'description' => 'Complete perimeter and interior monitoring bundle featuring weatherproof bullet and dome cameras paired with a network video recorder.',
                'specs'       => array('4K ultra-HD optics', 'Remote mobile monitoring ready', 'PoE NVR with motion alerts'),
            ),
            array(
                'sku'         => 'UMB-DET-04',
                'name'        => 'Handheld Metal Detector & Flashlight Set',
                'category'    => 'Screening & Tactical',
                'price_naira' => 55000,
                'description' => 'High-sensitivity screening wand paired with a rechargeable aircraft-aluminium flashlight for event gates, lobbies, and worship venues.',
                'specs'       => array('Audio & silent vibration alert', 'Adjustable sensitivity switch', 'USB-C tactical torch included'),
            ),
            array(
                'sku'         => 'UMB-FAK-05',
                'name'        => 'Tactical Trauma & First-Aid Response Kit',
                'category'    => 'Emergency & Safety',
                'price_naira' => 38000,
                'description' => 'Field-ready emergency pouch stocked for rapid bleeding control, burns, sprains, and responder stabilisation prior to ambulance arrival.',
                'specs'       => array('Tourniquet & pressure dressings', 'Sterile burn & wound supplies', 'MOLLE quick-rip nylon pouch'),
            ),
            array(
                'sku'         => 'UMB-ACC-06',
                'name'        => 'Biometric & RFID Access Control Terminal',
                'category'    => 'Surveillance & Access',
                'price_naira' => 95000,
                'description' => 'Dual-factor door controller combining optical fingerprint verification with encrypted RFID card access and shift attendance logging.',
                'specs'       => array('Fingerprint + RFID card reader', 'Up to 3,000 enrolled users', 'Electric lock relay & tamper alarm'),
            ),
        );
    }

    public static function format_naira(int $amount): string {
        return '₦' . number_format(max(0, $amount));
    }
}
