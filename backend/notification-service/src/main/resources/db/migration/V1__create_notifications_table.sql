
CREATE TABLE notifications (

                               id BIGINT NOT NULL AUTO_INCREMENT,

                               user_id BIGINT NOT NULL,

                               itinerary_id BIGINT NOT NULL,

                               message VARCHAR(500) NOT NULL,

                               created_at DATETIME NOT NULL
                                                        DEFAULT CURRENT_TIMESTAMP,

                               is_read BOOLEAN NOT NULL DEFAULT FALSE,

                               PRIMARY KEY (id),

                               CONSTRAINT uk_notification_itinerary
                                   UNIQUE (itinerary_id),

                               INDEX idx_notification_user (user_id),

                               INDEX idx_notification_user_read (user_id, is_read)
);
