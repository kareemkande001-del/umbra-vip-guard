<?php
if (!defined('ABSPATH')) {
    exit;
}

class UMBRA_Admin {
    public static function init(): void {
        add_action('admin_menu', array(__CLASS__, 'register_menus'));
        add_action('admin_post_umbra_admin_update_student', array(__CLASS__, 'handle_update_student'));
        add_action('admin_post_umbra_admin_grade_assessment', array(__CLASS__, 'handle_grade_assessment'));
        add_action('admin_post_umbra_admin_save_settings', array(__CLASS__, 'handle_save_settings'));
        add_action('admin_post_umbra_admin_update_order', array(__CLASS__, 'handle_update_order'));
    }

    public static function register_menus(): void {
        add_menu_page(
            'UMBRA Training Academy',
            'UMBRA Academy',
            'manage_options',
            'umbra-academy',
            array(__CLASS__, 'render_students_page'),
            'dashicons-shield-alt',
            26
        );
        add_submenu_page('umbra-academy', 'Students & Payments', 'Students & Payments', 'manage_options', 'umbra-academy', array(__CLASS__, 'render_students_page'));
        add_submenu_page('umbra-academy', 'Assessments', 'Assessments', 'manage_options', 'umbra-academy-assessments', array(__CLASS__, 'render_assessments_page'));
        add_submenu_page('umbra-academy', 'Store Orders', 'Store Orders', 'manage_options', 'umbra-academy-orders', array(__CLASS__, 'render_orders_page'));
        add_submenu_page('umbra-academy', 'Course Manuals', 'Course Manuals', 'manage_options', 'umbra-academy-manuals', array(__CLASS__, 'render_manuals_page'));
        add_submenu_page('umbra-academy', 'Academy Settings', 'Settings', 'manage_options', 'umbra-academy-settings', array(__CLASS__, 'render_settings_page'));
    }

    public static function handle_update_student(): void {
        if (!current_user_can('manage_options')) {
            wp_die('Unauthorized', 403);
        }
        check_admin_referer('umbra_admin_student');

        global $wpdb;
        $student_id = (int) ($_POST['student_id'] ?? 0);
        $payment_status = sanitize_text_field(wp_unslash($_POST['payment_status'] ?? 'Pending Payment'));
        $programme_track = sanitize_text_field(wp_unslash($_POST['programme_track'] ?? ''));
        $cert_approved = !empty($_POST['certificate_approved']) ? 1 : 0;

        $update = array(
            'payment_status'       => $payment_status,
            'certificate_approved' => $cert_approved,
        );

        $meta = UMBRA_Courses::get_course_meta($programme_track);
        if ($meta) {
            $update['programme_track'] = $programme_track;
            $update['duration_weeks'] = $meta['duration_weeks'];
            $update['duration_label'] = $meta['duration_label'];
            $update['course_fee_naira'] = $meta['fee'];
        }

        if ($cert_approved === 1) {
            $existing_code = $wpdb->get_var($wpdb->prepare("SELECT certificate_code FROM {$wpdb->prefix}umbra_students WHERE id = %d", $student_id));
            if (!$existing_code) {
                $update['certificate_code'] = 'CERT-UMB-' . gmdate('Y') . '-' . strtoupper(substr(wp_generate_password(6, false, false), 0, 6));
            }
        }

        $wpdb->update($wpdb->prefix . 'umbra_students', $update, array('id' => $student_id));
        wp_safe_redirect(admin_url('admin.php?page=umbra-academy&updated=1'));
        exit;
    }

    public static function handle_grade_assessment(): void {
        if (!current_user_can('manage_options')) {
            wp_die('Unauthorized', 403);
        }
        check_admin_referer('umbra_admin_grade');

        global $wpdb;
        $id = (int) ($_POST['assessment_id'] ?? 0);
        $score = max(0, min(100, (int) ($_POST['score'] ?? 0)));
        $feedback = sanitize_textarea_field(wp_unslash($_POST['feedback'] ?? ''));

        $wpdb->update(
            $wpdb->prefix . 'umbra_assessments',
            array('score' => $score, 'feedback' => $feedback, 'status' => 'Graded'),
            array('id' => $id)
        );

        wp_safe_redirect(admin_url('admin.php?page=umbra-academy-assessments&graded=1'));
        exit;
    }

    public static function handle_update_order(): void {
        if (!current_user_can('manage_options')) {
            wp_die('Unauthorized', 403);
        }
        check_admin_referer('umbra_admin_order');

        global $wpdb;
        $order_id = (int) ($_POST['order_id'] ?? 0);
        $status = sanitize_text_field(wp_unslash($_POST['status'] ?? 'Awaiting Payment & Confirmation'));
        $wpdb->update($wpdb->prefix . 'umbra_store_orders', array('status' => $status), array('id' => $order_id));

        wp_safe_redirect(admin_url('admin.php?page=umbra-academy-orders&updated=1'));
        exit;
    }

    public static function handle_save_settings(): void {
        if (!current_user_can('manage_options')) {
            wp_die('Unauthorized', 403);
        }
        check_admin_referer('umbra_admin_settings');

        update_option('umbra_academy_settings', array(
            'bank_name'      => sanitize_text_field(wp_unslash($_POST['bank_name'] ?? '')),
            'account_name'   => sanitize_text_field(wp_unslash($_POST['account_name'] ?? '')),
            'account_number' => sanitize_text_field(wp_unslash($_POST['account_number'] ?? '')),
            'contact_phone'  => sanitize_text_field(wp_unslash($_POST['contact_phone'] ?? '')),
            'contact_email'  => sanitize_email(wp_unslash($_POST['contact_email'] ?? '')),
            'office_address' => sanitize_text_field(wp_unslash($_POST['office_address'] ?? '')),
            'formspree_url'  => esc_url_raw(wp_unslash($_POST['formspree_url'] ?? '')),
        ));

        wp_safe_redirect(admin_url('admin.php?page=umbra-academy-settings&saved=1'));
        exit;
    }

    public static function render_students_page(): void {
        global $wpdb;
        $students = $wpdb->get_results("SELECT * FROM {$wpdb->prefix}umbra_students ORDER BY created_at DESC");
        $courses = UMBRA_Courses::get_courses();
        ?>
        <div class="wrap">
          <h1>UMBRA Training Academy — Students &amp; Payment Verification</h1>
          <?php if (!empty($_GET['updated'])) : ?>
            <div class="notice notice-success is-dismissible"><p>Student record updated.</p></div>
          <?php endif; ?>
          <table class="wp-list-table widefat fixed striped">
            <thead>
              <tr>
                <th>Passport / ID</th>
                <th>Student</th>
                <th>Enrolled Course (Admin-Editable Only)</th>
                <th>Payment Proof</th>
                <th>Controls</th>
              </tr>
            </thead>
            <tbody>
            <?php if (empty($students)) : ?>
              <tr><td colspan="5">No students enrolled yet. Place <code>[umbra_academy_portal]</code> on your Academy page.</td></tr>
            <?php endif; ?>
            <?php foreach ($students as $stu) : ?>
              <tr>
                <td>
                  <?php if (!empty($stu->passport_url)) : ?>
                    <img src="<?php echo esc_url($stu->passport_url); ?>" alt="Passport" style="width:52px;height:62px;object-fit:cover;border-radius:4px;margin-bottom:4px;">
                  <?php endif; ?>
                  <br><strong><?php echo esc_html($stu->student_code); ?></strong>
                </td>
                <td>
                  <strong><?php echo esc_html($stu->full_name); ?></strong><br>
                  <?php echo esc_html($stu->email); ?><br>
                  <?php echo esc_html($stu->phone); ?>
                </td>
                <td>
                  <?php echo esc_html($stu->programme_track); ?><br>
                  <em><?php echo esc_html($stu->duration_label); ?> · <?php echo esc_html(UMBRA_Courses::format_naira((int) $stu->course_fee_naira)); ?></em>
                </td>
                <td>
                  <strong><?php echo esc_html($stu->payment_status); ?></strong><br>
                  <?php if (!empty($stu->payment_reference)) : ?>
                    Ref: <?php echo esc_html($stu->payment_reference); ?><br>
                  <?php endif; ?>
                  <?php if (!empty($stu->payment_receipt_url)) : ?>
                    <a href="<?php echo esc_url($stu->payment_receipt_url); ?>" target="_blank" rel="noopener noreferrer">View Receipt</a>
                  <?php endif; ?>
                </td>
                <td>
                  <form method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>">
                    <?php wp_nonce_field('umbra_admin_student'); ?>
                    <input type="hidden" name="action" value="umbra_admin_update_student">
                    <input type="hidden" name="student_id" value="<?php echo esc_attr((string) $stu->id); ?>">
                    <select name="programme_track" style="max-width:210px;margin-bottom:4px;">
                      <?php foreach ($courses as $name => $meta) : ?>
                        <option value="<?php echo esc_attr($name); ?>" <?php selected($stu->programme_track, $name); ?>><?php echo esc_html($name); ?></option>
                      <?php endforeach; ?>
                    </select><br>
                    <select name="payment_status" style="margin-bottom:4px;">
                      <?php foreach (array('Pending Payment', 'Awaiting Verification', 'Paid') as $st) : ?>
                        <option value="<?php echo esc_attr($st); ?>" <?php selected($stu->payment_status, $st); ?>><?php echo esc_html($st); ?></option>
                      <?php endforeach; ?>
                    </select><br>
                    <label><input type="checkbox" name="certificate_approved" value="1" <?php checked((int) $stu->certificate_approved, 1); ?>> Approve Certificate</label><br>
                    <button type="submit" class="button button-primary" style="margin-top:6px;">Save</button>
                  </form>
                </td>
              </tr>
            <?php endforeach; ?>
            </tbody>
          </table>
        </div>
        <?php
    }

    public static function render_assessments_page(): void {
        global $wpdb;
        $rows = $wpdb->get_results("
            SELECT a.*, s.full_name, s.student_code, s.programme_track
            FROM {$wpdb->prefix}umbra_assessments a
            LEFT JOIN {$wpdb->prefix}umbra_students s ON a.student_id = s.id
            ORDER BY a.submitted_at DESC
        ");
        ?>
        <div class="wrap">
          <h1>Assignments &amp; Final Exams</h1>
          <table class="wp-list-table widefat fixed striped">
            <thead><tr><th>Student</th><th>Assessment</th><th>Submission</th><th>Grade</th></tr></thead>
            <tbody>
              <?php if (empty($rows)) : ?><tr><td colspan="4">No submissions yet.</td></tr><?php endif; ?>
              <?php foreach ($rows as $row) : ?>
                <tr>
                  <td><strong><?php echo esc_html($row->full_name ?: 'Unknown'); ?></strong><br><?php echo esc_html($row->student_code); ?><br><em><?php echo esc_html($row->programme_track); ?></em></td>
                  <td><?php echo esc_html($row->assessment_type . ' · ' . $row->assessment_code); ?><br>Status: <strong><?php echo esc_html($row->status); ?></strong></td>
                  <td><?php echo nl2br(esc_html(wp_trim_words($row->submission_text, 60))); ?></td>
                  <td>
                    <form method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>">
                      <?php wp_nonce_field('umbra_admin_grade'); ?>
                      <input type="hidden" name="action" value="umbra_admin_grade_assessment">
                      <input type="hidden" name="assessment_id" value="<?php echo esc_attr((string) $row->id); ?>">
                      <input type="number" name="score" min="0" max="100" value="<?php echo esc_attr((string) ($row->score ?? '')); ?>" placeholder="Score %" style="width:80px;"><br>
                      <textarea name="feedback" rows="2" placeholder="Instructor feedback" style="width:100%;margin-top:4px;"><?php echo esc_textarea((string) ($row->feedback ?? '')); ?></textarea>
                      <button type="submit" class="button button-primary" style="margin-top:4px;">Save Grade</button>
                    </form>
                  </td>
                </tr>
              <?php endforeach; ?>
            </tbody>
          </table>
        </div>
        <?php
    }

    public static function render_orders_page(): void {
        global $wpdb;
        $orders = $wpdb->get_results("SELECT * FROM {$wpdb->prefix}umbra_store_orders ORDER BY created_at DESC");
        ?>
        <div class="wrap">
          <h1>Security Store Orders</h1>
          <table class="wp-list-table widefat fixed striped">
            <thead><tr><th>Order Ref</th><th>Buyer</th><th>Items</th><th>Total</th><th>Status</th></tr></thead>
            <tbody>
              <?php if (empty($orders)) : ?><tr><td colspan="5">No store orders yet.</td></tr><?php endif; ?>
              <?php foreach ($orders as $order) : $items = json_decode($order->items_json, true) ?: array(); ?>
                <tr>
                  <td><strong><?php echo esc_html($order->order_ref); ?></strong><br><?php echo esc_html($order->created_at); ?></td>
                  <td><strong><?php echo esc_html($order->full_name); ?></strong><br><?php echo esc_html($order->email); ?><br><?php echo esc_html($order->phone); ?><br><em><?php echo esc_html($order->buyer_type . ' · ' . $order->delivery_method); ?></em></td>
                  <td>
                    <?php foreach ($items as $it) : ?>
                      <?php echo esc_html(($it['name'] ?? '') . ' × ' . ($it['quantity'] ?? 1)); ?><br>
                    <?php endforeach; ?>
                  </td>
                  <td><strong><?php echo esc_html(UMBRA_Courses::format_naira((int) $order->total_naira)); ?></strong></td>
                  <td>
                    <form method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>">
                      <?php wp_nonce_field('umbra_admin_order'); ?>
                      <input type="hidden" name="action" value="umbra_admin_update_order">
                      <input type="hidden" name="order_id" value="<?php echo esc_attr((string) $order->id); ?>">
                      <select name="status">
                        <?php foreach (array('Awaiting Payment & Confirmation', 'Paid / Processing', 'Ready for Pickup', 'Dispatched', 'Completed') as $st) : ?>
                          <option value="<?php echo esc_attr($st); ?>" <?php selected($order->status, $st); ?>><?php echo esc_html($st); ?></option>
                        <?php endforeach; ?>
                      </select>
                      <button type="submit" class="button">Update</button>
                    </form>
                  </td>
                </tr>
              <?php endforeach; ?>
            </tbody>
          </table>
        </div>
        <?php
    }

    public static function render_manuals_page(): void {
        $manuals = UMBRA_Courses::get_all_manuals();
        ?>
        <div class="wrap">
          <h1>Course Study Manuals (Course-Locked &amp; Downloadable)</h1>
          <p>Students can only see and download the manual assigned to their enrolled course track once payment is verified.</p>
          <table class="wp-list-table widefat fixed striped">
            <thead><tr><th>Code</th><th>Title</th><th>Authorised Course Track(s)</th><th>Duration Label</th><th>Download</th></tr></thead>
            <tbody>
              <?php foreach ($manuals as $m) : ?>
                <tr>
                  <td><code><?php echo esc_html($m['code'] ?? ''); ?></code></td>
                  <td><strong><?php echo esc_html($m['title'] ?? ''); ?></strong></td>
                  <td><?php echo esc_html(implode(', ', (array) ($m['courseTracks'] ?? array()))); ?></td>
                  <td><?php echo esc_html($m['weekLabel'] ?? ''); ?></td>
                  <td><a class="button" href="<?php echo esc_url(UMBRA_Downloads::get_download_url((string) ($m['id'] ?? ''))); ?>">Download PDF</a></td>
                </tr>
              <?php endforeach; ?>
            </tbody>
          </table>
        </div>
        <?php
    }

    public static function render_settings_page(): void {
        $s = get_option('umbra_academy_settings', array());
        ?>
        <div class="wrap">
          <h1>UMBRA Academy Settings</h1>
          <?php if (!empty($_GET['saved'])) : ?><div class="notice notice-success is-dismissible"><p>Settings saved.</p></div><?php endif; ?>
          <form method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>" style="max-width:640px;">
            <?php wp_nonce_field('umbra_admin_settings'); ?>
            <input type="hidden" name="action" value="umbra_admin_save_settings">
            <table class="form-table">
              <tr><th>Bank Name</th><td><input type="text" class="regular-text" name="bank_name" value="<?php echo esc_attr($s['bank_name'] ?? ''); ?>"></td></tr>
              <tr><th>Account Name</th><td><input type="text" class="regular-text" name="account_name" value="<?php echo esc_attr($s['account_name'] ?? ''); ?>"></td></tr>
              <tr><th>Account Number</th><td><input type="text" class="regular-text" name="account_number" value="<?php echo esc_attr($s['account_number'] ?? ''); ?>"></td></tr>
              <tr><th>Contact Phone</th><td><input type="text" class="regular-text" name="contact_phone" value="<?php echo esc_attr($s['contact_phone'] ?? ''); ?>"></td></tr>
              <tr><th>Contact Email</th><td><input type="email" class="regular-text" name="contact_email" value="<?php echo esc_attr($s['contact_email'] ?? ''); ?>"></td></tr>
              <tr><th>Office Address</th><td><input type="text" class="regular-text" name="office_address" value="<?php echo esc_attr($s['office_address'] ?? ''); ?>"></td></tr>
              <tr><th>Formspree URL</th><td><input type="url" class="regular-text" name="formspree_url" value="<?php echo esc_attr($s['formspree_url'] ?? 'https://formspree.io/f/mwlbngop'); ?>"></td></tr>
            </table>
            <button type="submit" class="button button-primary">Save Settings</button>
          </form>
        </div>
        <?php
    }
}
