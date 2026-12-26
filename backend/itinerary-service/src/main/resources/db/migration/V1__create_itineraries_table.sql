
CREATE TABLE itineraries (

                             id BIGINT NOT NULL AUTO_INCREMENT,

                             destination_id BIGINT NOT NULL,

                             user_id BIGINT NOT NULL,

                             start_date DATE NOT NULL,

                             end_date DATE NOT NULL,

                             PRIMARY KEY (id),

                             CONSTRAINT chk_itinerary_dates
                                 CHECK (end_date >= start_date)

);
