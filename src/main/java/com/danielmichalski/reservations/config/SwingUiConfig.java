package com.danielmichalski.reservations.config;

import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

/**
 * Re-enables Swing UI component scanning only when the "web" profile is NOT active.
 * The main Application class excludes the ui package from scanning; this config
 * brings it back for the desktop (Swing) mode.
 */
@Configuration
@Profile("!web")
@ComponentScan("com.danielmichalski.reservations.ui")
public class SwingUiConfig {
}
