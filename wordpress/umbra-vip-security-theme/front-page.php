<?php
/**
 * Front Page Template — UMBRA VIP SECURITY SERVICES LIMITED
 *
 * @package UmbraVipSecurity
 */

get_header();
$departments = umbra_get_departments();
?>

<section class="umbra-hero">
  <div class="umbra-container">
    <p class="umbra-eyebrow">Abuja, Nigeria &middot; Safety &middot; Trust &middot; Integrity</p>
    <h1>YOUR SECURITY. OUR PRIORITY. YOUR PEACE OF MIND.</h1>
    <p class="umbra-hero-lead">Integrated Security. Intelligent Protection. Uncompromising Professionalism.</p>
    <p class="umbra-hero-sub">
      UMBRA VIP SECURITY SERVICES LIMITED delivers integrated security and risk-management solutions designed to protect lives, property, information, and business operations.
    </p>
    <div class="umbra-btn-row">
      <a class="umbra-btn umbra-btn-gold" href="<?php echo esc_url(home_url('/request-assessment/')); ?>">
        Request a Security Assessment &rarr;
      </a>
      <a class="umbra-btn umbra-btn-outline-light" href="<?php echo esc_url(home_url('/services/')); ?>">
        Explore Our Services
      </a>
      <a class="umbra-btn umbra-btn-outline-light" href="<?php echo esc_url(home_url('/training-academy/')); ?>">
        Training Academy Portal
      </a>
    </div>
  </div>
</section>

<section class="umbra-section">
  <div class="umbra-container">
    <div class="umbra-section-header">
      <p class="umbra-eyebrow umbra-eyebrow-muted">Integrated Operational Doctrine</p>
      <h2>Protection Beyond Conventional Security</h2>
      <p>
        We combine disciplined personnel, electronic surveillance, diplomatic and event protocol, investigative intelligence, and specialist training under one accountable command structure.
      </p>
    </div>

    <div class="umbra-grid umbra-grid-2 umbra-grid-4">
      <div class="umbra-card">
        <span class="umbra-card-meta">01 &middot; Personnel</span>
        <h3>Trained &amp; Vetted Officers</h3>
        <p>Disciplined security guards, VIP close protection specialists, and supervisors vetted to strict ethical standards.</p>
      </div>
      <div class="umbra-card">
        <span class="umbra-card-meta">02 &middot; Technology</span>
        <h3>Electronic Surveillance &amp; SOC</h3>
        <p>Modern CCTV, access control, intrusion alarms, and structured monitoring desk response procedures.</p>
      </div>
      <div class="umbra-card">
        <span class="umbra-card-meta">03 &middot; Protocol</span>
        <h3>Event &amp; Diplomatic Protocol</h3>
        <p>Dedicated Event Security (Bouncers), layered venue access, VIP reception lines, and diplomatic choreography.</p>
      </div>
      <div class="umbra-card">
        <span class="umbra-card-meta">04 &middot; Readiness</span>
        <h3>Training Academy &amp; Store</h3>
        <p>11 certified academy courses with downloadable manuals, Martial Arts pathways, and vetted security equipment.</p>
      </div>
    </div>
  </div>
</section>

<section class="umbra-section umbra-section-alt">
  <div class="umbra-container">
    <div class="umbra-section-header">
      <p class="umbra-eyebrow umbra-eyebrow-muted">Ten Specialist Divisions</p>
      <h2>Our Security Services</h2>
      <p>Targeted operational capabilities serving corporate facilities, diplomatic missions, places of worship, institutions, and private residences across Nigeria.</p>
    </div>

    <div class="umbra-grid umbra-grid-2 umbra-grid-3">
      <?php foreach ($departments as $idx => $dept) : ?>
        <article class="umbra-card">
          <span class="umbra-card-meta">Dept <?php echo esc_html(str_pad((string) ($idx + 1), 2, '0', STR_PAD_LEFT)); ?></span>
          <h3><?php echo esc_html($dept['name']); ?></h3>
          <p><?php echo esc_html($dept['summary']); ?></p>
          <a class="umbra-card-link" href="<?php echo esc_url(home_url('/services/#' . $dept['slug'])); ?>">
            View Department &rarr;
          </a>
        </article>
      <?php endforeach; ?>
    </div>
  </div>
</section>

<section class="umbra-section">
  <div class="umbra-container">
    <div class="umbra-grid umbra-grid-2">
      <div class="umbra-card">
        <span class="umbra-card-meta">Academy Portal</span>
        <h3>UMBRA Training Academy</h3>
        <p>Enroll in Physical Security, Executive Protection, Electronic Security, Investigative Intelligence, Cybersecurity, Event Security (Bouncers), Diplomatic Protocol, Unarmed Combat, Obstacle, First Aid, or Fire Training with proper course durations and downloadable course-only manuals.</p>
        <a class="umbra-btn umbra-btn-navy" style="margin-top:10px; align-self:flex-start;" href="<?php echo esc_url(home_url('/training-academy/')); ?>">
          Open Student Portal
        </a>
      </div>
      <div class="umbra-card">
        <span class="umbra-card-meta">Equipment &amp; Gadgets</span>
        <h3>UMBRA Security Store</h3>
        <p>Order vetted body cameras, encrypted radios, 4K CCTV kits, handheld metal detectors, tactical trauma kits, and biometric access terminals for clients, staff, and the general public.</p>
        <a class="umbra-btn umbra-btn-outline-dark" style="margin-top:10px; align-self:flex-start;" href="<?php echo esc_url(home_url('/store/')); ?>">
          Browse Security Store
        </a>
      </div>
    </div>
  </div>
</section>

<section class="umbra-section umbra-section-dark">
  <div class="umbra-container" style="text-align:center;">
    <p class="umbra-eyebrow">Abuja Headquarters &middot; Nationwide Operations</p>
    <h2 style="font-size:clamp(1.75rem,3.5vw,2.5rem); margin-top:10px;">LET US HELP YOU PROTECT WHAT MATTERS.</h2>
    <p style="color:var(--umbra-light-muted); max-width:640px; margin:14px auto 0;">
      Request a confidential security assessment for your corporate premises, residence, place of worship, institution, or upcoming VIP event.
    </p>
    <div class="umbra-btn-row" style="justify-content:center;">
      <a class="umbra-btn umbra-btn-gold" href="<?php echo esc_url(home_url('/request-assessment/')); ?>">
        Request a Security Assessment &rarr;
      </a>
      <a class="umbra-btn umbra-btn-outline-light" href="tel:<?php echo esc_attr(umbra_company_info('phone_intl')); ?>">
        Call <?php echo esc_html(umbra_company_info('phone')); ?>
      </a>
    </div>
  </div>
</section>

<?php get_footer(); ?>
