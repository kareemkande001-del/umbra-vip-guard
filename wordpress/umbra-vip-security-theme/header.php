<!doctype html>
<html <?php language_attributes(); ?>>
<head>
  <meta charset="<?php bloginfo('charset'); ?>">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>

<header class="umbra-header">
  <div class="umbra-container umbra-header-inner">
    <a class="umbra-brand" href="<?php echo esc_url(home_url('/')); ?>">
      <img src="<?php echo esc_url(umbra_logo_url()); ?>" alt="<?php esc_attr_e('UMBRA VIP Security Logo', 'umbra-vip-security'); ?>">
      <span class="umbra-brand-text">
        <span class="umbra-brand-title">UMBRA VIP SECURITY</span>
        <span class="umbra-brand-sub">Safety &middot; Trust &middot; Integrity</span>
      </span>
    </a>

    <nav class="umbra-nav-desktop" aria-label="<?php esc_attr_e('Primary Menu', 'umbra-vip-security'); ?>">
      <?php
      if (has_nav_menu('primary')) {
          wp_nav_menu(array(
              'theme_location' => 'primary',
              'container'      => false,
              'depth'          => 1,
          ));
      } else {
          ?>
          <ul>
            <li><a href="<?php echo esc_url(home_url('/')); ?>">Home</a></li>
            <li><a href="<?php echo esc_url(home_url('/about/')); ?>">About</a></li>
            <li><a href="<?php echo esc_url(home_url('/services/')); ?>">Services</a></li>
            <li><a href="<?php echo esc_url(home_url('/martial-arts/')); ?>">Martial Arts</a></li>
            <li><a href="<?php echo esc_url(home_url('/store/')); ?>">Store</a></li>
            <li><a href="<?php echo esc_url(home_url('/training-academy/')); ?>">Academy</a></li>
            <li><a href="<?php echo esc_url(home_url('/careers/')); ?>">Careers</a></li>
            <li><a href="<?php echo esc_url(home_url('/recruitment/')); ?>">Recruitment</a></li>
            <li><a href="<?php echo esc_url(home_url('/contact/')); ?>">Contact</a></li>
          </ul>
          <?php
      }
      ?>
      <a class="umbra-btn umbra-btn-gold" href="<?php echo esc_url(home_url('/request-assessment/')); ?>">
        Request Assessment
      </a>
    </nav>

    <button type="button" class="umbra-mobile-toggle" id="umbra-menu-toggle" aria-expanded="false" aria-controls="umbra-mobile-drawer" aria-label="Toggle navigation menu">
      &#9776;
    </button>
  </div>

  <div class="umbra-mobile-drawer" id="umbra-mobile-drawer">
    <ul>
      <li><a href="<?php echo esc_url(home_url('/')); ?>">Home</a></li>
      <li><a href="<?php echo esc_url(home_url('/about/')); ?>">About Us</a></li>
      <li><a href="<?php echo esc_url(home_url('/services/')); ?>">Our Services</a></li>
      <li><a href="<?php echo esc_url(home_url('/martial-arts/')); ?>">Martial Arts</a></li>
      <li><a href="<?php echo esc_url(home_url('/store/')); ?>">Security Store</a></li>
      <li><a href="<?php echo esc_url(home_url('/training-academy/')); ?>">Training Academy</a></li>
      <li><a href="<?php echo esc_url(home_url('/careers/')); ?>">Careers</a></li>
      <li><a href="<?php echo esc_url(home_url('/recruitment/')); ?>">Recruitment</a></li>
      <li><a href="<?php echo esc_url(home_url('/contact/')); ?>">Contact</a></li>
    </ul>
    <div style="margin-top:12px;">
      <a class="umbra-btn umbra-btn-gold" style="width:100%;" href="<?php echo esc_url(home_url('/request-assessment/')); ?>">
        Request a Security Assessment
      </a>
    </div>
  </div>
</header>
<main>
