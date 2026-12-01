USE KN_Telecom_DB; 

CREATE TABLE cart_items (
	
    id INT NOT NULL AUTO_INCREMENT,
    customerId INT NOT NULL, 
    
    itemType VARCHAR(50) NOT NULL, 
    serviceName VARCHAR(150) NOT NULL, 
    serviceCode VARCHAR(100) DEFAULT NULL, 
    servicePrice DECIMAL(10, 2) NOT NULL, 
    
    quantity INT NOT NULL DEFAULT 1, 
    
    itemDetails JSON DEFAULT NULL, 
    
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP, 
    
    PRIMARY KEY (id), 
    
    INDEX idx_cart_customer (customerId),
    
    CONSTRAINT fk_cart_customer
		FOREIGN KEY (customerId)
        REFERENCES customerCreationInfo(id)
        ON DELETE CASCADE
) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4;

-- *********************** QUERIES *****************************
SELECT * FROM cart_items;
