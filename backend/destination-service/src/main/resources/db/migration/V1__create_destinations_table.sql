CREATE TABLE destinations (
                              id BIGINT NOT NULL AUTO_INCREMENT,
                              name VARCHAR(150) NOT NULL,
                              country VARCHAR(100) NOT NULL,
                              description TEXT,
                              image_url VARCHAR(500),

                              PRIMARY KEY (id)
);
