<?php
/**
 * Template Name: Recruitment
 *
 * @package UmbraVipSecurity
 */
get_header();
?>
<section class="umbra-hero" style="padding:52px 0;">
  <div class="umbra-container">
    <p class="umbra-eyebrow">Vetting &amp; Onboarding</p>
    <h1>Recruitment</h1>
    <p class="umbra-hero-sub">Submit your operational profile for screening across manned guarding, event security (bouncers), close protection, electronic monitoring, and protocol roles.</p>
  </div>
</section>
<section class="umbra-section umbra-section-alt">
  <div class="umbra-container" style="max-width:780px;">
    <form class="umbra-card" action="<?php echo esc_url(umbra_company_info('formspree')); ?>" method="POST" style="gap:16px;">
      <input type="hidden" name="formType" value="Recruitment Application">
      <div class="umbra-form-grid umbra-form-grid-2">
        <div class="umbra-field">
          <label for="rec-name">Full Name *</label>
          <input id="rec-name" name="fullName" type="text" required>
        </div>
        <div class="umbra-field">
          <label for="rec-phone">Phone Number *</label>
          <input id="rec-phone" name="phone" type="tel" required>
        </div>
        <div class="umbra-field">
          <label for="rec-email">Email Address *</label>
          <input id="rec-email" name="email" type="email" required>
        </div>
        <div class="umbra-field">
          <label for="rec-role">Position Applied *</label>
          <input id="rec-role" name="position" type="text" required placeholder="e.g. Guard, Bouncer, CCTV Operator">
        </div>
      </div>
      <div class="umbra-field">
        <label for="rec-exp">Experience Summary *</label>
        <textarea id="rec-exp" name="message" rows="4" required placeholder="Brief summary of previous security roles, certifications, and location..."></textarea>
      </div>
      <button type="submit" class="umbra-btn umbra-btn-gold" style="align-self:flex-start;">Submit Application</button>
    </form>
  </div>
</section>
<?php get_footer(); ?>
