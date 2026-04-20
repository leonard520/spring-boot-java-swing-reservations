package com.danielmichalski.reservations.integration;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.FilterType;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

import com.danielmichalski.reservations.Application;
import com.danielmichalski.reservations.config.SwingUiConfig;

/**
 * Test-only main class that starts the Spring Boot app excluding Swing UI beans.
 * Used for E2E testing when the production Application.main() fails due to
 * bean-name conflicts between ui.forms.*.controller.* and web.*.Controller.
 */
@SpringBootApplication
@ComponentScan(
        basePackages = "com.danielmichalski.reservations",
        excludeFilters = {
                @ComponentScan.Filter(type = FilterType.REGEX,
                        pattern = "com\\.danielmichalski\\.reservations\\.ui\\..*"),
                @ComponentScan.Filter(type = FilterType.ASSIGNABLE_TYPE,
                        classes = {Application.class, WebIntegrationTestConfig.class, SwingUiConfig.class})
        }
)
@EntityScan("com.danielmichalski.reservations.domain")
@EnableJpaRepositories("com.danielmichalski.reservations.domain")
public class WebTestApplication {

    public static void main(String[] args) {
        SpringApplication.run(WebTestApplication.class, args);
    }
}
