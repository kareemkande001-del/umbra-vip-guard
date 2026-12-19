</main>
<footer class="umbra-footer">
  <div class="umbra-container">
    <div class="umbra-footer-grid">
      <div>
        <div class="umbra-brand" style="margin-bottom:14px;">
          <img src="<?php echo esc_url(umbra_logo_url()); ?>" alt="UMBRA VIP Security Logo">
          <span class="umbra-brand-text">
            <span class="umbra-brand-title">UMBRA VIP SECURITY</span>
            <span class="umbra-brand-sub">Safety &middot; Trust &middot; Integrity</span>
          </span>
        </div>
        <p style="font-size:13px; max-width:340px;">
          UMBRA VIP SECURITY SERVICES LIMITED is an integrated security and risk-management company headquartered in Abuja, Nigeria, protecting lives, property, information, and institutional operations.
        </p>
      </div>

      <div>
        <h2>Quick Links</h2>
        <ul>
          <li><a href="<?php echo esc_url(home_url('/')); ?>">Home</a></li>
          <li><a href="<?php echo esc_url(home_url('/about/')); ?>">About Us</a></li>
          <li><a href="<?php echo esc_url(home_url('/services/')); ?>">Our Services</a></li>
          <li><a href="<?php echo esc_url(home_url('/martial-arts/')); ?>">Martial Arts</a></li>
          <li><a href="<?php echo esc_url(home_url('/store/')); ?>">Security Store</a></li>
          <li><a href="<?php echo esc_url(home_url('/training-academy/')); ?>">Training Academy</a></li>
          <li><a href="<?php echo esc_url(home_url('/careers/')); ?>">Careers</a></li>
          <li><a href="<?php echo esc_url(home_url('/recruitment/')); ?>">Recruitment</a></li>
          <li><a href="<?php echo esc_url(home_url('/contact/')); ?>">Contact Us</a></li>
        </ul>
      </div>

      <div>
        <h2>Our Services</h2>
        <ul>
          <?php foreach (umbra_get_departments() as $dept) : ?>
            <li>
              <a href="<?php echo esc_url(home_url('/services/#' . $dept['slug'])); ?>">
                <?php echo esc_html($dept['short']); ?>
              </a>
            </li>
          <?php endforeach; ?>
        </ul>
      </div>

      <div>
        <h2>Contact</h2>
        <ul>
          <li><a href="tel:<?php echo esc_attr(umbra_company_info('phone_intl')); ?>"><?php echo esc_html(umbra_company_info('phone')); ?></a></li>
          <li><a href="mailto:<?php echo esc_attr(umbra_company_info('email')); ?>"><?php echo esc_html(umbra_company_info('email')); ?></a></li>
          <li><?php echo esc_html(umbra_company_info('address')); ?></li>
          <li style="padding-top:6px;">
            <a class="umbra-btn umbra-btn-outline-light" href="<?php echo esc_url(umbra_company_info('whatsapp')); ?>" target="_blank" rel="noopener noreferrer">
              WhatsApp Operations Desk
            </a>
          </li>
        </ul>
      </div>
    </div>

    <div class="umbra-footer-bottom">
      <p>&copy; <?php echo esc_html(gmdate('Y')); ?> UMBRA VIP SECURITY SERVICES LIMITED. All Rights Reserved.</p>
      <div style="display:flex; gap:16px;">
        <a href="<?php echo esc_url(home_url('/privacy-policy/')); ?>">Privacy Policy</a>
        <a href="<?php echo esc_url(home_url('/terms-of-service/')); ?>">Terms of Service</a>
      </div>
    </div>
  </div>
</footer>
<?php wp_footer(); ?>
</body>
</html>
