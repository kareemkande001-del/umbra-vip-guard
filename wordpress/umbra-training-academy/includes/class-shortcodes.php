<?php
if (!defined('ABSPATH')) {
    exit;
}

class UMBRA_Shortcodes {
    public static function init(): void {
        add_shortcode('umbra_academy_portal', array(__CLASS__, 'render_portal'));
        add_shortcode('umbra_course_catalog', array(__CLASS__, 'render_course_catalog'));
        add_shortcode('umbra_study_materials', array(__CLASS__, 'render_study_materials'));
        add_shortcode('umbra_security_store', array(__CLASS__, 'render_store'));
    }

    public static function render_course_catalog(): string {
        $courses = UMBRA_Courses::get_courses();
        ob_start();
        echo '<div class="ua-grid ua-grid-3">';
        foreach ($courses as $name => $meta) {
            echo '<div class="ua-card">';
            echo '<p class="ua-meta">' . esc_html($meta['duration_label']) . '</p>';
            echo '<h3>' . esc_html($name) . '</h3>';
            echo '<p class="ua-price">' . esc_html(UMBRA_Courses::format_naira((int) $meta['fee'])) . '</p>';
            echo '</div>';
        }
        echo '</div>';
        return (string) ob_get_clean();
    }

    public static function render_study_materials(): string {
        if (!is_user_logged_in()) {
            return '<div class="ua-notice">Please sign in to access and download study materials for your registered course.</div>';
        }
        $student = UMBRA_Enrollment::get_student_by_user(get_current_user_id());
        if (!$student) {
            return '<div class="ua-notice">No student enrollment found for your account.</div>';
        }
        if ($student->payment_status !== 'Paid') {
            return '<div class="ua-notice">Course payment verification is required before study materials unlock.</div>';
        }
        return self::render_materials_for_track($student->programme_track);
    }

    private static function render_materials_for_track(string $track): string {
        $manuals = UMBRA_Courses::get_materials_for_track($track);
        if (empty($manuals)) {
            return '<div class="ua-notice">No study manuals assigned yet for <strong>' . esc_html($track) . '</strong>.</div>';
        }
        ob_start();
        foreach ($manuals as $m) {
            echo '<article class="ua-card" style="margin-bottom:20px;">';
            echo '<div class="ua-flex-between">';
            echo '<div><p class="ua-meta">' . esc_html(($m['code'] ?? '') . ' · ' . ($m['weekLabel'] ?? '')) . '</p>';
            echo '<h3>' . esc_html($m['title'] ?? '') . '</h3></div>';
            echo '<a class="ua-btn ua-btn-navy" href="' . esc_url(UMBRA_Downloads::get_download_url((string) ($m['id'] ?? ''))) . '">Download PDF</a>';
            echo '</div>';
            echo '<p>' . esc_html($m['summary'] ?? '') . '</p>';
            if (!empty($m['objectives'])) {
                echo '<h4>Learning Objectives</h4><ul>';
                foreach ((array) $m['objectives'] as $obj) {
                    echo '<li>' . esc_html($obj) . '</li>';
                }
                echo '</ul>';
            }
            foreach ((array) ($m['sections'] ?? array()) as $sec) {
                echo '<h4>' . esc_html($sec['heading'] ?? '') . '</h4>';
                echo '<p>' . esc_html($sec['content'] ?? '') . '</p>';
                if (!empty($sec['bulletPoints'])) {
                    echo '<ul>';
                    foreach ((array) $sec['bulletPoints'] as $bp) {
                        echo '<li>' . esc_html($bp) . '</li>';
                    }
                    echo '</ul>';
                }
            }
            if (!empty($m['safetyNotice'])) {
                echo '<div class="ua-warning"><strong>Safety Notice:</strong> ' . esc_html($m['safetyNotice']) . '</div>';
            }
            echo '</article>';
        }
        return (string) ob_get_clean();
    }

    public static function render_portal(): string {
        $ok = isset($_GET['umbra_ok']) ? sanitize_text_field(wp_unslash($_GET['umbra_ok'])) : '';
        $err = isset($_GET['umbra_err']) ? sanitize_text_field(wp_unslash($_GET['umbra_err'])) : '';
        $settings = get_option('umbra_academy_settings', array());

        ob_start();
        if ($ok !== '') {
            echo '<div class="ua-success">' . esc_html($ok) . '</div>';
        }
        if ($err !== '') {
            echo '<div class="ua-error">' . esc_html($err) . '</div>';
        }

        if (!is_user_logged_in()) {
            $courses = UMBRA_Courses::get_courses();
            ?>
            <div class="ua-tabs" data-ua-tabs>
              <button type="button" class="ua-tab is-active" data-ua-tab="login">Student Login</button>
              <button type="button" class="ua-tab" data-ua-tab="register">Register Student</button>
            </div>

            <div class="ua-card ua-pane" data-ua-pane="login">
              <h3>Sign In to Training Academy</h3>
              <?php wp_login_form(array('redirect' => get_permalink(), 'label_username' => 'Email or Username')); ?>
            </div>

            <div class="ua-card ua-pane" data-ua-pane="register" style="display:none;">
              <h3>New Student Registration (Passport Required)</h3>
              <form method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>" enctype="multipart/form-data" class="ua-form">
                <?php wp_nonce_field('umbra_register', 'umbra_reg_nonce'); ?>
                <input type="hidden" name="action" value="umbra_student_register">
                <div class="ua-grid ua-grid-2">
                  <label>Full Name * <input type="text" name="full_name" required></label>
                  <label>Email Address * <input type="email" name="email" required></label>
                  <label>Phone Number * <input type="tel" name="phone" required></label>
                  <label>Password (8+ chars) * <input type="password" name="password" minlength="8" required></label>
                </div>
                <label>Select Course (Locked after enrollment) *
                  <select name="programme_track" required>
                    <?php foreach ($courses as $name => $meta) : ?>
                      <option value="<?php echo esc_attr($name); ?>">
                        <?php echo esc_html($name . ' — ' . $meta['duration_label'] . ' (' . UMBRA_Courses::format_naira((int) $meta['fee']) . ')'); ?>
                      </option>
                    <?php endforeach; ?>
                  </select>
                </label>
                <label>Upload Passport Photograph (JPG/PNG/WebP, max 2MB) *
                  <input type="file" name="passport_photo" accept="image/jpeg,image/png,image/webp" required>
                </label>
                <button type="submit" class="ua-btn ua-btn-gold">Register &amp; Proceed to Payment</button>
              </form>
            </div>
            <?php
            return (string) ob_get_clean();
        }

        $student = UMBRA_Enrollment::get_student_by_user(get_current_user_id());
        if (!$student) {
            if (current_user_can('manage_options')) {
                return '<div class="ua-card"><h3>Administrator Account</h3><p>Manage students, payment verification, course locks, grades, store orders, and manuals in the WordPress Admin panel.</p><a class="ua-btn ua-btn-navy" href="' . esc_url(admin_url('admin.php?page=umbra-academy')) . '">Open UMBRA Academy Admin</a></div>';
            }
            return '<div class="ua-notice">No student enrollment record found for this account.</div>';
        }

        // Student header
        ?>
        <div class="ua-card ua-header-bar">
          <div>
            <p class="ua-meta"><?php echo esc_html($student->student_code . ' · ' . $student->cohort); ?></p>
            <h3>Welcome, <?php echo esc_html($student->full_name); ?></h3>
            <p><strong>Course:</strong> <?php echo esc_html($student->programme_track); ?> (<?php echo esc_html($student->duration_label); ?>) &middot; <strong>Tuition:</strong> <?php echo esc_html(UMBRA_Courses::format_naira((int) $student->course_fee_naira)); ?></p>
          </div>
          <a class="ua-btn ua-btn-outline" href="<?php echo esc_url(wp_logout_url(get_permalink())); ?>">Sign Out</a>
        </div>
        <?php

        // Payment verification gate
        if ($student->payment_status !== 'Paid') {
            ?>
            <div class="ua-card" style="margin-top:20px;">
              <p class="ua-meta">Payment Status: <?php echo esc_html($student->payment_status); ?></p>
              <h3>Complete Tuition Payment to Unlock Your Course Portal</h3>
              <p>Transfer <strong><?php echo esc_html(UMBRA_Courses::format_naira((int) $student->course_fee_naira)); ?></strong> to:</p>
              <ul>
                <li><strong>Bank:</strong> <?php echo esc_html($settings['bank_name'] ?? ''); ?></li>
                <li><strong>Account Name:</strong> <?php echo esc_html($settings['account_name'] ?? 'UMBRA VIP SECURITY SERVICES LIMITED'); ?></li>
                <li><strong>Account Number:</strong> <?php echo esc_html($settings['account_number'] ?? ''); ?></li>
              </ul>
              <form method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>" enctype="multipart/form-data" class="ua-form">
                <?php wp_nonce_field('umbra_payment', 'umbra_pay_nonce'); ?>
                <input type="hidden" name="action" value="umbra_submit_payment">
                <div class="ua-grid ua-grid-2">
                  <label>Payment Method
                    <select name="payment_method">
                      <option>Bank Transfer</option>
                      <option>POS / Card</option>
                      <option>Direct Deposit</option>
                    </select>
                  </label>
                  <label>Transfer Reference * <input type="text" name="payment_reference" required value="<?php echo esc_attr((string) ($student->payment_reference ?? '')); ?>"></label>
                </div>
                <label>Upload Payment Receipt (optional JPG/PNG/PDF)
                  <input type="file" name="payment_receipt" accept="image/jpeg,image/png,application/pdf">
                </label>
                <button type="submit" class="ua-btn ua-btn-gold">Submit Payment Proof</button>
              </form>
            </div>
            <?php
            return (string) ob_get_clean();
        }

        // Paid Student Workspace
        ?>
        <div class="ua-tabs" data-ua-tabs style="margin-top:20px;">
          <button type="button" class="ua-tab is-active" data-ua-tab="materials">Study Materials (Downloadable)</button>
          <button type="button" class="ua-tab" data-ua-tab="assessments">Assignments &amp; Exam</button>
          <button type="button" class="ua-tab" data-ua-tab="idcard">Student ID Card</button>
          <button type="button" class="ua-tab" data-ua-tab="cert">Certificate</button>
        </div>

        <div class="ua-pane" data-ua-pane="materials">
          <p class="ua-meta" style="margin-bottom:10px;">Showing only materials for your registered course: <strong><?php echo esc_html($student->programme_track); ?></strong></p>
          <?php echo self::render_materials_for_track($student->programme_track); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
        </div>

        <div class="ua-pane ua-card" data-ua-pane="assessments" style="display:none;">
          <h3>Submit Assignment or Final Exam</h3>
          <form method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>" class="ua-form">
            <?php wp_nonce_field('umbra_assessment', 'umbra_asg_nonce'); ?>
            <input type="hidden" name="action" value="umbra_submit_assessment">
            <div class="ua-grid ua-grid-2">
              <label>Type
                <select name="assessment_type"><option>Assignment</option><option>Final Exam</option></select>
              </label>
              <label>Assessment Code <input type="text" name="assessment_code" value="ASG-1" required></label>
            </div>
            <label>Response / Summary * <textarea name="submission_text" rows="5" required></textarea></label>
            <label>Supporting Link (Optional) <input type="url" name="submission_url" placeholder="https://..."></label>
            <button type="submit" class="ua-btn ua-btn-navy">Submit for Grading</button>
          </form>
        </div>

        <div class="ua-pane ua-card" data-ua-pane="idcard" style="display:none;">
          <div class="ua-id-card">
            <?php if (!empty($student->passport_url)) : ?>
              <img src="<?php echo esc_url($student->passport_url); ?>" alt="Student Passport" class="ua-passport">
            <?php endif; ?>
            <div>
              <p class="ua-meta">UMBRA VIP TRAINING ACADEMY — STUDENT ID</p>
              <h3><?php echo esc_html($student->full_name); ?></h3>
              <p><strong>ID:</strong> <?php echo esc_html($student->student_code); ?></p>
              <p><strong>Course:</strong> <?php echo esc_html($student->programme_track); ?></p>
              <p><strong>Duration:</strong> <?php echo esc_html($student->duration_label); ?></p>
              <p><strong>Status:</strong> Verified Enrolled</p>
            </div>
          </div>
        </div>

        <div class="ua-pane ua-card" data-ua-pane="cert" style="display:none;">
          <?php if ((int) $student->certificate_approved === 1) : ?>
            <div class="ua-certificate">
              <p class="ua-meta">UMBRA VIP SECURITY SERVICES LIMITED</p>
              <h3>Certificate of Completion</h3>
              <p>This certifies that <strong><?php echo esc_html($student->full_name); ?></strong> has completed <strong><?php echo esc_html($student->programme_track); ?></strong> (<?php echo esc_html($student->duration_label); ?>).</p>
              <p class="ua-meta">Certificate No: <?php echo esc_html((string) $student->certificate_code); ?></p>
            </div>
          <?php else : ?>
            <div class="ua-notice">Your completion certificate will appear here once approved by the Training Academy Administrator.</div>
          <?php endif; ?>
        </div>
        <?php
        return (string) ob_get_clean();
    }

    public static function render_store(): string {
        $products = UMBRA_Courses::get_store_products();
        ob_start();
        ?>
        <div class="ua-grid ua-grid-3" id="ua-store-grid">
          <?php foreach ($products as $p) : ?>
            <article class="ua-card">
              <p class="ua-meta"><?php echo esc_html($p['category'] . ' · ' . $p['sku']); ?></p>
              <h3><?php echo esc_html($p['name']); ?></h3>
              <p><?php echo esc_html($p['description']); ?></p>
              <ul>
                <?php foreach ($p['specs'] as $sp) : ?><li><?php echo esc_html($sp); ?></li><?php endforeach; ?>
              </ul>
              <div class="ua-flex-between" style="margin-top:auto; padding-top:10px;">
                <span class="ua-price"><?php echo esc_html(UMBRA_Courses::format_naira((int) $p['price_naira'])); ?></span>
                <button type="button" class="ua-btn ua-btn-navy ua-add-cart" data-sku="<?php echo esc_attr($p['sku']); ?>">Add to Order</button>
              </div>
            </article>
          <?php endforeach; ?>
        </div>

        <div class="ua-card" id="ua-order-box" style="margin-top:28px;">
          <h3>Order Request Basket (<span id="ua-cart-count">0</span> items)</h3>
          <div id="ua-cart-summary" style="font-size:14px; color:#475569;">No items added yet.</div>
          <form id="ua-order-form" class="ua-form" style="margin-top:14px;">
            <div class="ua-grid ua-grid-2">
              <label>Full Name * <input type="text" name="full_name" required></label>
              <label>Email * <input type="email" name="email" required></label>
              <label>Phone * <input type="tel" name="phone" required></label>
              <label>Buyer Type
                <select name="buyer_type">
                  <option>Client / Organisation</option>
                  <option>UMBRA Staff</option>
                  <option>General Public</option>
                </select>
              </label>
            </div>
            <div class="ua-grid ua-grid-2">
              <label>Delivery Method
                <select name="delivery_method">
                  <option>Pickup at Abuja HQ (Area 10, Garki)</option>
                  <option>Courier Delivery</option>
                </select>
              </label>
              <label>Delivery Address (if courier) <input type="text" name="delivery_address"></label>
            </div>
            <button type="submit" class="ua-btn ua-btn-gold">Submit Store Order Request</button>
            <div id="ua-order-status" role="status"></div>
          </form>
        </div>
        <?php
        return (string) ob_get_clean();
    }
}
