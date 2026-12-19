<?php
/**
 * Template Name: Contact Us
 *
 * @package UmbraVipSecurity
 */
get_header();
?>
<section class="umbra-hero" style="padding:52px 0;">
  <div class="umbra-container">
    <p class="umbra-eyebrow">Abuja Operations Desk</p>
    <h1>Contact Us</h1>
    <p class="umbra-hero-sub">Reach our headquarters for security deployments, training enrollment, equipment orders, or diplomatic enquiries.</p>
  </div>
</section>

<section class="umbra-section umbra-section-alt">
  <div class="umbra-container">
    <div class="umbra-grid umbra-grid-2">
      <div class="umbra-card">
        <span class="umbra-card-meta">Headquarters</span>
        <h3>Abuja Office</h3>
        <p><?php echo esc_html(umbra_company_info('address')); ?></p>
        <p><strong>Phone:</strong> <a href="tel:<?php echo esc_attr(umbra_company_info('phone_intl')); ?>"><?php echo esc_html(umbra_company_info('phone')); ?></a></p>
        <p><strong>Email:</strong> <a href="mailto:<?php echo esc_attr(umbra_company_info('email')); ?>"><?php echo esc_html(umbra_company_info('email')); ?></a></p>
        <div style="margin-top:8px;">
          <a class="umbra-btn umbra-btn-navy" href="<?php echo esc_url(umbra_company_info('whatsapp')); ?>" target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a>
        </div>
      </div>

      <form class="umbra-card" action="<?php echo esc_url(umbra_company_info('formspree')); ?>" method="POST" style="gap:14px;">
        <span class="umbra-card-meta">Direct Message</span>
        <h3>Send an Enquiry</h3>
        <div class="umbra-field">
          <label for="c-name">Full Name *</label>
          <input id="c-name" name="fullName" type="text" required>
        </div>
        <div class="umbra-field">
          <label for="c-email">Email *</label>
          <input id="c-email" name="email" type="email" required>
        </div>
        <div class="umbra-field">
          <label for="c-msg">Message *</label>
          <textarea id="c-msg" name="message" rows="4" required></textarea>
        </div>
        <button type="submit" class="umbra-btn umbra-btn-gold" style="align-self:flex-start;">Send Message</button>
      </form>
    </div>
  </div>
</section>
<?php get_footer(); ?>
