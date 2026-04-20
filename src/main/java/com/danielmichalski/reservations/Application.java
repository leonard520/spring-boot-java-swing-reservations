package com.danielmichalski.reservations;

import com.danielmichalski.reservations.util.ui.LookAndFeelUtils;
import org.springframework.boot.autoconfigure.EnableAutoConfiguration;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.AutoConfigurationExcludeFilter;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.boot.context.TypeExcludeFilter;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.FilterType;
import org.springframework.boot.SpringBootConfiguration;

import java.util.Arrays;

@SpringBootConfiguration
@EnableAutoConfiguration
@ComponentScan(
        basePackages = "com.danielmichalski.reservations",
        excludeFilters = {
                @ComponentScan.Filter(type = FilterType.CUSTOM, classes = TypeExcludeFilter.class),
                @ComponentScan.Filter(type = FilterType.CUSTOM, classes = AutoConfigurationExcludeFilter.class),
                @ComponentScan.Filter(type = FilterType.REGEX, pattern = "com\\.danielmichalski\\.reservations\\.ui\\..*")
        }
)
public class Application {

    public static void main(String... args) {
        ConfigurableApplicationContext context;

        if (isWebProfile(args)) {
            context = new SpringApplicationBuilder(Application.class)
                    .headless(true)
                    .run(args);
        } else {
            LookAndFeelUtils.setWindowsLookAndFeel();
            context = new SpringApplicationBuilder(Application.class)
                    .headless(false)
                    .run(args);
            displayMainFrame(context);
        }
    }

    private static boolean isWebProfile(String[] args) {
        String activeProfiles = System.getProperty("spring.profiles.active", "");
        String envProfiles = System.getenv("SPRING_PROFILES_ACTIVE");
        String combined = activeProfiles + "," + (envProfiles != null ? envProfiles : "");
        for (String arg : args) {
            if (arg.contains("spring.profiles.active")) {
                combined += "," + arg;
            }
        }
        return combined.contains("web");
    }

    private static void displayMainFrame(ConfigurableApplicationContext context) {
        javax.swing.SwingUtilities.invokeLater(() -> {
            com.danielmichalski.reservations.ui.mainmenu.controller.MainMenuController mainMenuController =
                    context.getBean(com.danielmichalski.reservations.ui.mainmenu.controller.MainMenuController.class);
            mainMenuController.prepareAndOpenFrame();
        });
    }
}
