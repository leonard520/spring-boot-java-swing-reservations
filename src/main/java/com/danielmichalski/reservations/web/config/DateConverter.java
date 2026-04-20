package com.danielmichalski.reservations.web.config;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Date;

public final class DateConverter {

    private DateConverter() {
    }

    public static LocalDate toLocalDate(Date date) {
        if (date == null) {
            return null;
        }
        return date.toInstant().atZone(ZoneId.systemDefault()).toLocalDate();
    }

    public static Date toDate(LocalDate localDate) {
        if (localDate == null) {
            return null;
        }
        return Date.from(localDate.atStartOfDay(ZoneId.systemDefault()).toInstant());
    }
}
