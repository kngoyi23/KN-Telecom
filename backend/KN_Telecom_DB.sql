CREATE DATABASE IF NOT EXISTS KN_Telecom_DB; 

USE KN_Telecom_DB;

-- below: dropping.recreating the tables

SET FOREIGN_KEY_CHECKS = 0; -- ignoring foreign rules

DROP TABLE IF EXISTS customerCreationInfo;
DROP TABLE IF EXISTS computerService;
DROP TABLE IF EXISTS global_Service;
DROP TABLE IF EXISTS mobile_service;
DROP TABLE IF EXISTS tv_service; 
DROP TABLE IF EXISTS internet_service;
DROP TABLE IF EXISTS customersOtherInfo;

DROP TABLE IF EXISTS customersLogInInfo;
DROP TABLE IF EXISTS devices;
DROP TABLE IF EXISTS deviceToPlan;

SET FOREIGN_KEY_CHECKS = 1; -- enforcing foreign rules

CREATE TABLE customerCreationInfo(
	id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(100),
    username VARCHAR(100),
    password VARCHAR(100),
    first_name VARCHAR(75),
    last_name VARCHAR(75),
    date_of_birth DATE,
    phone_number VARCHAR(20),
    
    UNIQUE (email, username, phone_number)
    
);

SELECT * FROM customerCreationInfo;

CREATE TABLE customersLogInInfo(

	id INT PRIMARY KEY,
    email VARCHAR(100),
    username VARCHAR(100),
    password VARCHAR(100),
    
    FOREIGN KEY (id) REFERENCES customerCreationInfo(id)
    
);

SELECT * FROM customersLogInInfo;

CREATE TABLE computerService(
	id INT NOT NULL AUTO_INCREMENT,
    customerId INT NOT NULL,
    service_Name VARCHAR(50),
    service_Type VARCHAR(50),
    service_Code VARCHAR(50),
    service_Price DECIMAL(5,2), -- total number of digits = 5, and 2 digits after decimal point
    
    PRIMARY KEY (id),
    FOREIGN KEY (customerId) REFERENCES customerCreationInfo(id)
);

SELECT * FROM computerService;

CREATE TABLE global_Service(
	id INT NOT NULL AUTO_INCREMENT,
    customerId INT NOT NULL,
    service_Name VARCHAR(50),
    service_Type VARCHAR(50),
    service_Code VARCHAR(50),
    service_Price DECIMAL(5,2),
    
    PRIMARY KEY (id),
    FOREIGN KEY (customerId) REFERENCES customerCreationInfo(id)
);

SELECT * FROM global_Service;

CREATE TABLE mobile_service(
	id INT NOT NULL AUTO_INCREMENT,
    customerId INT NOT NULL,
    service_Name VARCHAR(50),
    service_Type VARCHAR(50),
    service_Code VARCHAR(50),
    service_Price DECIMAL(5,2),
    
    PRIMARY KEY (id),
    FOREIGN KEY (customerId) REFERENCES customerCreationInfo(id)
);

SELECT * FROM mobile_service;

CREATE TABLE tv_service(
	id INT NOT NULL AUTO_INCREMENT,
    customerId INT NOT NULL,
    service_Name VARCHAR(50),
    service_Type VARCHAR(50),
    service_Code VARCHAR(50),
    service_Price DECIMAL(5,2),
    
    PRIMARY KEY (id),
    FOREIGN KEY (customerId) REFERENCES customerCreationInfo(id)
);

SELECT * FROM tv_service;

CREATE TABLE internet_service(
	id INT NOT NULL AUTO_INCREMENT,
    customerId INT NOT NULL,
    service_Name VARCHAR(50),
    service_Type VARCHAR(50),
    service_Code VARCHAR(50),
    service_Price DECIMAL(5,2),
    
    PRIMARY KEY (id),
    FOREIGN KEY (customerId) REFERENCES customerCreationInfo(id)
);

SELECT * FROM internet_service;

CREATE TABLE devices(
	id INT NOT NULL AUTO_INCREMENT,
    customerId INT NOT NULL, 
    deviceName VARCHAR(100),
    price DECIMAL(10,2),
    PRIMARY KEY (id),
    FOREIGN KEY (customerId) REFERENCES customerCreationInfo(id)
);

SELECT * FROM devices;

CREATE TABLE deviceToPlan (
	id INT AUTO_INCREMENT PRIMARY KEY,
    customerId INT NOT NULL, 
    deviceId INT NULL,
    mobilePlanId INT NOT NULL, 
    
    phoneSource ENUM('OWN_PHONE', 'KN_PHONE', 'CART_PHONE') NOT NULL,
    
    FOREIGN KEY (customerId) REFERENCES customerCreationInfo(id),
    FOREIGN KEY (deviceId) REFERENCES devices(id),
    FOREIGN KEY (mobilePlanId) REFERENCES mobile_service(id),
    
    UNIQUE (deviceId),
    UNIQUE (mobilePlanId),
    
    CONSTRAINT chck_phone_source_device 
    CHECK 
    (
		(phoneSource = 'OWN_PHONE' AND deviceId IS NULL) 
        OR
        (
			phoneSource IN ('KN_PHONE' , 'CART_PHONE')
            AND deviceId IS NOT NULL
        )
    )
);

SELECT * FROM deviceToPlan;

SHOW  TABLES; 