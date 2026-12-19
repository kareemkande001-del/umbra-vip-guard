<?php
/**
 * Template Name: Request Security Assessment
 *
 * @package UmbraVipSecurity
 */
get_header();
$formspree_url = umbra_company_info('formspree');
?>
<section class="umbra-hero" style="padding:52px 0;">
  <div class="umbra-container">
    <p class="umbra-eyebrow">Confidential Consultation</p>
    <h1>Request a Security Assessment</h1>
    <p class="umbra-hero-sub">Share your facility or protection requirements below. Submissions route directly to our Abuja operations desk.</p>
  </div>
</section>

<section class="umbra-section umbra-section-alt">
  <div class="umbra-container" style="max-width:780px;">
    <form class="umbra-card" action="<?php echo esc_url($formspree_url); ?>" method="POST" style="gap:18px;">
      <div class="umbra-form-grid umbra-form-grid-2">
        <div class="umbra-field">
          <label for="assess-name">Full Name *</label>
          <input id="assess-name" name="fullName" type="text" required placeholder="Your full name">
        </div>
        <div class="umbra-field">
          <label for="assess-org">Organisation (Optional)</label>
          <input id="assess-org" name="organisation" type="text" placeholder="Company or institution">
        </div>
        <div class="umbra-field">
          <label for="assess-email">Email Address *</label>
          <input id="assess-email" name="email" type="email" required placeholder="you@example.com">
        </div>
        <div class="umbra-field">
          <label for="assess-phone">Phone Number *</label>
          <input id="assess-phone" name="phone" type="tel" required placeholder="080...">
        </div>
      </div>

      <div class="umbra-form-grid umbra-form-grid-2">
        <div class="umbra-field">
          <label for="assess-service">Primary Service Needed *</label>
          <select id="assess-service" name="service" required>
            <?php foreach (umbra_get_departments() as $dept) : ?>
              <option value="<?php echo esc_attr($dept['name']); ?>"><?php echo esc_html($dept['name']); ?></option>
            <?php endforeach; ?>
          </select>
        </div>
        <div class="umbra-field">
          <label for="assess-location">Facility Location *</label>
          <input id="assess-location" name="location" type="text" required placeholder="e.g. Maitama, Abuja">
        </div>
      </div>

      <div class="umbra-field">
        <label for="assess-notes">Security Requirements &amp; Details *</label>
        <textarea id="assess-notes" name="message" rows="5" required placeholder="Describe your site, staffing requirements, event dates, or concerns..."></textarea>
      </div>

      <div>
        <button type="submit" class="umbra-btn umbra-btn-gold">Submit Assessment Request</button>
      </div>
    </form>
  </div>
</section>
<?php get_footer(); ?>
