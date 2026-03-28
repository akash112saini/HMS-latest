-- MariaDB dump 10.19  Distrib 10.4.28-MariaDB, for osx10.10 (x86_64)
--
-- Host: localhost    Database: hms_db_v3
-- ------------------------------------------------------
-- Server version	10.4.28-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `attendance`
--

DROP TABLE IF EXISTS `attendance`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `attendance` (
  `id` varchar(50) NOT NULL,
  `student_id` varchar(50) DEFAULT NULL,
  `date` varchar(20) DEFAULT NULL,
  `check_in_time` varchar(20) DEFAULT NULL,
  `check_out_time` varchar(20) DEFAULT NULL,
  `status` varchar(20) DEFAULT NULL,
  `biometric_id` varchar(50) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `self_marked` tinyint(1) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `attendance`
--

LOCK TABLES `attendance` WRITE;
/*!40000 ALTER TABLE `attendance` DISABLE KEYS */;
INSERT INTO `attendance` VALUES ('0eb015f9-b3d1-45e6-bf3f-9214425a60c5','c0ce4305-50c5-4599-a155-1a606afc9f07','2026-03-25',NULL,NULL,'absent',NULL,'2026-03-25 09:52:37',0),('e396cd00-18e3-4e0b-9f55-498a8ca0605b','25c588ad-c778-4f9d-98bc-50a4b86e9d6d','2026-03-25',NULL,NULL,'absent',NULL,'2026-03-25 09:52:37',0);
/*!40000 ALTER TABLE `attendance` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `buildings`
--

DROP TABLE IF EXISTS `buildings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `buildings` (
  `id` varchar(50) NOT NULL,
  `name` varchar(100) DEFAULT NULL,
  `total_floors` int(11) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `buildings`
--

LOCK TABLES `buildings` WRITE;
/*!40000 ALTER TABLE `buildings` DISABLE KEYS */;
INSERT INTO `buildings` VALUES ('640053ff-e497-4072-95be-347f4216cdd2','Block B - Girls Hostel',4,'South Campus','2026-03-25 09:48:59'),('67bd3921-3085-4ae2-9e12-e838ded07279','Block A - Boys Hostel',4,'North Campus','2026-03-25 09:45:23'),('8b5487da-d571-4348-8854-10535721083f','Block B - Girls Hostel',4,'South Campus','2026-03-25 09:45:23'),('8cf6f035-79cd-46b3-80ec-56ba2630a8d3','Block A - Boys Hostel',4,'North Campus','2026-03-25 14:55:17'),('a0aad05d-968c-4bc1-9285-0bbe275d8193','Block B - Girls Hostel',4,'South Campus','2026-03-25 14:55:17'),('b09d4218-d226-4a47-886d-be6a63ae4d59','Block A - Boys Hostel',4,'North Campus','2026-03-25 09:48:59');
/*!40000 ALTER TABLE `buildings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `fees`
--

DROP TABLE IF EXISTS `fees`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `fees` (
  `id` varchar(50) NOT NULL,
  `student_id` varchar(50) DEFAULT NULL,
  `fee_type` varchar(50) DEFAULT NULL,
  `amount` float DEFAULT NULL,
  `due_date` varchar(20) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `status` varchar(20) DEFAULT NULL,
  `paid_date` varchar(20) DEFAULT NULL,
  `electricity_units` float DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `fees`
--

LOCK TABLES `fees` WRITE;
/*!40000 ALTER TABLE `fees` DISABLE KEYS */;
/*!40000 ALTER TABLE `fees` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `floors`
--

DROP TABLE IF EXISTS `floors`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `floors` (
  `id` varchar(50) NOT NULL,
  `building_id` varchar(50) DEFAULT NULL,
  `floor_number` int(11) DEFAULT NULL,
  `name` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `floors`
--

LOCK TABLES `floors` WRITE;
/*!40000 ALTER TABLE `floors` DISABLE KEYS */;
INSERT INTO `floors` VALUES ('051d8ced-0c75-4650-8860-204c9e57e48b','67bd3921-3085-4ae2-9e12-e838ded07279',1,'Floor 1'),('25b0ab2c-3bf8-435f-bbad-112789900e1c','b09d4218-d226-4a47-886d-be6a63ae4d59',3,'Floor 3'),('2d249a8f-8427-4369-82de-6d623dc0ca87','8b5487da-d571-4348-8854-10535721083f',2,'Floor 2'),('39e24db4-3986-4dc2-a599-35d46c42378e','8b5487da-d571-4348-8854-10535721083f',3,'Floor 3'),('3cba291a-c8d7-40ca-9b24-35de611c92ae','8cf6f035-79cd-46b3-80ec-56ba2630a8d3',2,'Floor 2'),('3fef8e1a-282c-4a32-9582-10d9180f9f78','8cf6f035-79cd-46b3-80ec-56ba2630a8d3',4,'Floor 4'),('41601982-58c9-4d5b-b2ea-ecae14663ed3','8cf6f035-79cd-46b3-80ec-56ba2630a8d3',3,'Floor 3'),('4d452598-b1c5-40d9-bdd5-81c85c633478','b09d4218-d226-4a47-886d-be6a63ae4d59',4,'Floor 4'),('52dae285-9a41-4972-bd29-a6bfc3419f26','67bd3921-3085-4ae2-9e12-e838ded07279',2,'Floor 2'),('548d1b2a-b389-435d-86fb-8bcfbb57a1cb','a0aad05d-968c-4bc1-9285-0bbe275d8193',4,'Floor 4'),('60cd5e95-6582-44cb-a1a6-3cb58306bbe2','8cf6f035-79cd-46b3-80ec-56ba2630a8d3',1,'Floor 1'),('71c0c10a-69a0-43a8-8463-a4829fc1efc8','a0aad05d-968c-4bc1-9285-0bbe275d8193',2,'Floor 2'),('74193ed4-a8a0-4db5-a4a8-0932a4e01148','a0aad05d-968c-4bc1-9285-0bbe275d8193',3,'Floor 3'),('76c4eea7-0fb7-4533-b32f-c13d8af59d85','640053ff-e497-4072-95be-347f4216cdd2',1,'Floor 1'),('819abfc3-d939-4a85-aff9-972583e1f32e','a0aad05d-968c-4bc1-9285-0bbe275d8193',1,'Floor 1'),('a00cd61d-3737-4a28-8d68-9cb8e7660c68','b09d4218-d226-4a47-886d-be6a63ae4d59',1,'Floor 1'),('ab48ab9f-b57e-462d-94b4-475991f250a4','640053ff-e497-4072-95be-347f4216cdd2',4,'Floor 4'),('b019dcac-107e-407b-8a70-25b641f038cc','b09d4218-d226-4a47-886d-be6a63ae4d59',2,'Floor 2'),('ba47609d-dbbb-4de2-8934-f06edab3fb37','640053ff-e497-4072-95be-347f4216cdd2',3,'Floor 3'),('ce82a346-bced-4cf7-ab90-76c6d80c0df5','8b5487da-d571-4348-8854-10535721083f',4,'Floor 4'),('d8e8d80a-3669-46ad-9feb-6d522a04ea6f','640053ff-e497-4072-95be-347f4216cdd2',2,'Floor 2'),('dd6e526a-823c-49f1-b5d7-c4cec085f2ba','67bd3921-3085-4ae2-9e12-e838ded07279',4,'Floor 4'),('e5e15560-00c1-4991-8cec-5e245b50d57b','8b5487da-d571-4348-8854-10535721083f',1,'Floor 1'),('f282f214-c1d6-4003-a48f-ad0f029772b0','67bd3921-3085-4ae2-9e12-e838ded07279',3,'Floor 3');
/*!40000 ALTER TABLE `floors` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `leaves`
--

DROP TABLE IF EXISTS `leaves`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `leaves` (
  `id` varchar(50) NOT NULL,
  `student_id` varchar(50) DEFAULT NULL,
  `start_date` varchar(20) DEFAULT NULL,
  `end_date` varchar(20) DEFAULT NULL,
  `reason` text DEFAULT NULL,
  `leave_type` varchar(30) DEFAULT NULL,
  `destination_address` text DEFAULT NULL,
  `status` varchar(20) DEFAULT NULL,
  `approved_by` varchar(50) DEFAULT NULL,
  `admin_remarks` text DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `leaves`
--

LOCK TABLES `leaves` WRITE;
/*!40000 ALTER TABLE `leaves` DISABLE KEYS */;
/*!40000 ALTER TABLE `leaves` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `mess_menu`
--

DROP TABLE IF EXISTS `mess_menu`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `mess_menu` (
  `id` varchar(50) NOT NULL,
  `day` varchar(20) DEFAULT NULL,
  `breakfast` text DEFAULT NULL,
  `lunch` text DEFAULT NULL,
  `snacks` text DEFAULT NULL,
  `dinner` text DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `day` (`day`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `mess_menu`
--

LOCK TABLES `mess_menu` WRITE;
/*!40000 ALTER TABLE `mess_menu` DISABLE KEYS */;
INSERT INTO `mess_menu` VALUES ('11b79dab-4037-4b41-a176-daecf257b6c9','monday','Poha, Tea','Dal, Rice, Roti, Sabzi','Samosa, Tea','Paneer Curry, Roti, Rice','2026-03-25 09:45:23'),('de10630e-7d12-483f-8b37-248dffd92c03','tuesday','Idli, Sambar','Rajma, Rice, Roti','Pakora, Coffee','Dal Makhani, Naan','2026-03-25 09:45:23');
/*!40000 ALTER TABLE `mess_menu` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notifications`
--

DROP TABLE IF EXISTS `notifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `notifications` (
  `id` varchar(50) NOT NULL,
  `recipient_type` varchar(20) DEFAULT NULL,
  `recipient_id` varchar(50) DEFAULT NULL,
  `message` text DEFAULT NULL,
  `notification_type` varchar(30) DEFAULT NULL,
  `status` varchar(20) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notifications`
--

LOCK TABLES `notifications` WRITE;
/*!40000 ALTER TABLE `notifications` DISABLE KEYS */;
INSERT INTO `notifications` VALUES ('ec38cdd4-2507-48d0-ad65-90c459c04b26','student','bbe2e2a8-cef2-498a-9eba-25dd9ca77381','Welcome! Your login: akash109saini@gmail.com, Password: 07065544336','general','sent','2026-03-25 16:27:09');
/*!40000 ALTER TABLE `notifications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payments`
--

DROP TABLE IF EXISTS `payments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `payments` (
  `id` varchar(50) NOT NULL,
  `student_id` varchar(50) DEFAULT NULL,
  `amount` float DEFAULT NULL,
  `payment_method` varchar(30) DEFAULT NULL,
  `transaction_id` varchar(100) DEFAULT NULL,
  `remarks` text DEFAULT NULL,
  `fee_id` varchar(50) DEFAULT NULL,
  `for_month` int(11) DEFAULT NULL,
  `for_year` int(11) DEFAULT NULL,
  `payment_date` datetime DEFAULT NULL,
  `status` varchar(20) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payments`
--

LOCK TABLES `payments` WRITE;
/*!40000 ALTER TABLE `payments` DISABLE KEYS */;
/*!40000 ALTER TABLE `payments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `roles`
--

DROP TABLE IF EXISTS `roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `roles` (
  `id` varchar(50) NOT NULL,
  `name` varchar(100) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `permissions` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`permissions`)),
  `created_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `roles`
--

LOCK TABLES `roles` WRITE;
/*!40000 ALTER TABLE `roles` DISABLE KEYS */;
INSERT INTO `roles` VALUES ('04bcf464-7c39-49ef-ba23-787b869eb767','admin','Full system access','[\"all\"]','2026-03-25 09:45:23'),('67f125bd-d6b6-4a58-89bc-1c8e4d9248a4','warden','Manage hostel operations and attendance','[\"view_attendance\", \"mark_attendance\", \"view_students\", \"create_students\", \"edit_students\", \"view_rooms\", \"allocate_rooms\"]','2026-03-25 09:45:23'),('680418b8-f9be-4ae8-a1a3-ecbc774bdd7c','manager','Manage financial records and reports','[\"view_finance\", \"manage_fees\", \"record_payments\", \"view_reports\", \"view_students\", \"view_rooms\"]','2026-03-25 09:45:23'),('8c92708a-d110-4a78-8ad9-01952e742516','student','Basic student portal access','[\"view_profile\", \"mark_attendance\"]','2026-03-25 09:45:23');
/*!40000 ALTER TABLE `roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `rooms`
--

DROP TABLE IF EXISTS `rooms`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `rooms` (
  `id` varchar(50) NOT NULL,
  `building_id` varchar(50) DEFAULT NULL,
  `floor_id` varchar(50) DEFAULT NULL,
  `room_number` varchar(20) DEFAULT NULL,
  `capacity` int(11) DEFAULT NULL,
  `room_type` varchar(20) DEFAULT NULL,
  `rent_amount` float DEFAULT NULL,
  `is_available` tinyint(1) DEFAULT NULL,
  `current_occupancy` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `rooms`
--

LOCK TABLES `rooms` WRITE;
/*!40000 ALTER TABLE `rooms` DISABLE KEYS */;
INSERT INTO `rooms` VALUES ('0139e0d8-8550-4243-bf54-d222f5d382e2','a0aad05d-968c-4bc1-9285-0bbe275d8193','74193ed4-a8a0-4db5-a4a8-0932a4e01148','302',2,'shared',5000,1,1),('02420448-d28d-416b-8bac-d599eb578bef','b09d4218-d226-4a47-886d-be6a63ae4d59','25b0ab2c-3bf8-435f-bbad-112789900e1c','304',2,'shared',5000,1,1),('07f18dab-7696-4558-b658-9b555ba43472','640053ff-e497-4072-95be-347f4216cdd2','d8e8d80a-3669-46ad-9feb-6d522a04ea6f','201',2,'shared',5000,1,0),('09094f17-2d51-4ebb-9ec2-35feee866dc6','67bd3921-3085-4ae2-9e12-e838ded07279','dd6e526a-823c-49f1-b5d7-c4cec085f2ba','403',2,'shared',5000,1,0),('09393053-ccd5-4b9e-8a8b-b50358c900e5','640053ff-e497-4072-95be-347f4216cdd2','ab48ab9f-b57e-462d-94b4-475991f250a4','403',2,'shared',5000,1,0),('0ae28ae1-9743-40c5-920a-0c7df6be552b','8b5487da-d571-4348-8854-10535721083f','39e24db4-3986-4dc2-a599-35d46c42378e','301',2,'shared',5000,1,0),('0f6465ca-0d58-403c-b884-971e652be415','8b5487da-d571-4348-8854-10535721083f','ce82a346-bced-4cf7-ab90-76c6d80c0df5','405',2,'shared',5000,1,0),('0f806323-ae42-4da1-bb2e-3983bb2d2558','a0aad05d-968c-4bc1-9285-0bbe275d8193','74193ed4-a8a0-4db5-a4a8-0932a4e01148','305',2,'shared',5000,1,0),('113b9614-424a-45cf-bd54-e8fdebca20f3','8cf6f035-79cd-46b3-80ec-56ba2630a8d3','3fef8e1a-282c-4a32-9582-10d9180f9f78','404',2,'shared',5000,1,0),('124e61c1-6312-4c28-8f14-0127edd614c8','67bd3921-3085-4ae2-9e12-e838ded07279','f282f214-c1d6-4003-a48f-ad0f029772b0','303',2,'shared',5000,1,0),('125a89b3-df6f-416a-84cf-8ca091c11695','67bd3921-3085-4ae2-9e12-e838ded07279','f282f214-c1d6-4003-a48f-ad0f029772b0','304',2,'shared',5000,1,0),('12f0f1e8-fd84-4ae5-b1fd-5c3da2882e8e','a0aad05d-968c-4bc1-9285-0bbe275d8193','74193ed4-a8a0-4db5-a4a8-0932a4e01148','304',2,'shared',5000,1,0),('139e23d2-cd17-4a9d-8269-aad9857262c9','640053ff-e497-4072-95be-347f4216cdd2','ba47609d-dbbb-4de2-8934-f06edab3fb37','304',2,'shared',5000,1,0),('13d72d0c-dd3b-42e4-ba6d-fe8310c4252b','67bd3921-3085-4ae2-9e12-e838ded07279','52dae285-9a41-4972-bd29-a6bfc3419f26','201',2,'shared',5000,1,0),('1b7a5fa0-1c09-4a02-a632-e8bdc3acf9f8','67bd3921-3085-4ae2-9e12-e838ded07279','dd6e526a-823c-49f1-b5d7-c4cec085f2ba','404',2,'shared',5000,1,0),('1b90bbaa-a59b-4a03-bec0-c204335e2d2b','640053ff-e497-4072-95be-347f4216cdd2','ab48ab9f-b57e-462d-94b4-475991f250a4','404',2,'shared',5000,1,0),('1e80d84a-a2c9-477c-8402-17b5bae604e5','b09d4218-d226-4a47-886d-be6a63ae4d59','b019dcac-107e-407b-8a70-25b641f038cc','203',2,'shared',5000,1,0),('243ad630-9c20-4422-9a42-0408cc5ade6c','a0aad05d-968c-4bc1-9285-0bbe275d8193','71c0c10a-69a0-43a8-8463-a4829fc1efc8','203',2,'shared',5000,1,0),('24fa9289-e97e-4eed-9a1e-dfed00f58b3c','67bd3921-3085-4ae2-9e12-e838ded07279','051d8ced-0c75-4650-8860-204c9e57e48b','105',2,'shared',5000,1,0),('25bdef57-99d5-47a2-bc0b-d22074c4f615','640053ff-e497-4072-95be-347f4216cdd2','76c4eea7-0fb7-4533-b32f-c13d8af59d85','103',2,'shared',5000,1,0),('2685ae7b-c913-41b3-b28c-e14fd0b0631d','8b5487da-d571-4348-8854-10535721083f','2d249a8f-8427-4369-82de-6d623dc0ca87','204',2,'shared',5000,1,0),('28491f71-9a7f-4b11-aee2-c3ce5fd7fb39','a0aad05d-968c-4bc1-9285-0bbe275d8193','548d1b2a-b389-435d-86fb-8bcfbb57a1cb','403',2,'shared',5000,1,0),('2b91c45c-e3e8-4775-9bc9-90f922306913','b09d4218-d226-4a47-886d-be6a63ae4d59','25b0ab2c-3bf8-435f-bbad-112789900e1c','301',2,'shared',5000,1,0),('2dcce899-c05b-42c9-935d-c3f69a82caa3','8cf6f035-79cd-46b3-80ec-56ba2630a8d3','60cd5e95-6582-44cb-a1a6-3cb58306bbe2','105',2,'shared',5000,1,0),('2e22cce3-550a-4c4d-8610-307ebb685fd0','b09d4218-d226-4a47-886d-be6a63ae4d59','a00cd61d-3737-4a28-8d68-9cb8e7660c68','105',2,'shared',5000,1,0),('3170be8a-dfc5-4cf0-84e6-a7d59d924107','8cf6f035-79cd-46b3-80ec-56ba2630a8d3','60cd5e95-6582-44cb-a1a6-3cb58306bbe2','102',2,'shared',5000,1,0),('31fbb55f-e6f7-4ae9-826b-639e6f0e71a4','67bd3921-3085-4ae2-9e12-e838ded07279','52dae285-9a41-4972-bd29-a6bfc3419f26','202',2,'shared',5000,1,0),('320d75ce-7269-43d9-8fa6-f9ecbff93c50','8cf6f035-79cd-46b3-80ec-56ba2630a8d3','3fef8e1a-282c-4a32-9582-10d9180f9f78','403',2,'shared',5000,1,0),('3262642c-ade9-4736-8c66-54c62a2b04d4','b09d4218-d226-4a47-886d-be6a63ae4d59','25b0ab2c-3bf8-435f-bbad-112789900e1c','303',2,'shared',5000,1,0),('327d6bb8-a9ae-49df-99c3-7e2a517a49d3','8cf6f035-79cd-46b3-80ec-56ba2630a8d3','60cd5e95-6582-44cb-a1a6-3cb58306bbe2','104',2,'shared',5000,1,0),('33888211-b783-4756-a88a-abcbfcc716e6','67bd3921-3085-4ae2-9e12-e838ded07279','f282f214-c1d6-4003-a48f-ad0f029772b0','301',2,'shared',5000,1,0),('3a486318-d29d-426d-906b-d5e9237c089b','b09d4218-d226-4a47-886d-be6a63ae4d59','b019dcac-107e-407b-8a70-25b641f038cc','205',2,'shared',5000,1,0),('3a5a1adb-ca3f-430d-94d1-17bbe57129bb','8cf6f035-79cd-46b3-80ec-56ba2630a8d3','3cba291a-c8d7-40ca-9b24-35de611c92ae','204',2,'shared',5000,1,0),('3ae0ad6f-c18e-4c56-9874-d8210c331206','8cf6f035-79cd-46b3-80ec-56ba2630a8d3','3cba291a-c8d7-40ca-9b24-35de611c92ae','203',2,'shared',5000,1,0),('3df3da5e-bd4e-4003-a0f9-ab2b386eef27','8cf6f035-79cd-46b3-80ec-56ba2630a8d3','41601982-58c9-4d5b-b2ea-ecae14663ed3','304',2,'shared',5000,1,0),('3e8962c0-798c-4128-8134-dd772d8d993f','8b5487da-d571-4348-8854-10535721083f','2d249a8f-8427-4369-82de-6d623dc0ca87','202',2,'shared',5000,1,0),('40fdddfb-62a4-4e94-9d98-3dc9d661c272','640053ff-e497-4072-95be-347f4216cdd2','ba47609d-dbbb-4de2-8934-f06edab3fb37','305',2,'shared',5000,1,0),('423b5c9c-1d78-4f9f-bfba-8265258bb506','a0aad05d-968c-4bc1-9285-0bbe275d8193','71c0c10a-69a0-43a8-8463-a4829fc1efc8','204',2,'shared',5000,1,0),('43bc670b-3ec9-4269-81dc-3704919705ee','8b5487da-d571-4348-8854-10535721083f','2d249a8f-8427-4369-82de-6d623dc0ca87','203',2,'shared',5000,1,0),('43d0c27f-cb59-42e7-8d12-e4a472ffa611','b09d4218-d226-4a47-886d-be6a63ae4d59','4d452598-b1c5-40d9-bdd5-81c85c633478','402',2,'shared',5000,1,0),('4474e4fb-1bb1-4402-933f-e52c5d1a6479','8b5487da-d571-4348-8854-10535721083f','e5e15560-00c1-4991-8cec-5e245b50d57b','102',2,'shared',5000,1,0),('48568a22-0af8-4360-8978-12614f2e6228','8cf6f035-79cd-46b3-80ec-56ba2630a8d3','41601982-58c9-4d5b-b2ea-ecae14663ed3','305',2,'shared',5000,1,0),('4ed34432-3aeb-46ee-bf0d-7707a33e0ea0','67bd3921-3085-4ae2-9e12-e838ded07279','f282f214-c1d6-4003-a48f-ad0f029772b0','305',2,'shared',5000,1,0),('504c8ad6-868b-4620-8758-99f270c618d7','640053ff-e497-4072-95be-347f4216cdd2','ab48ab9f-b57e-462d-94b4-475991f250a4','405',2,'shared',5000,1,0),('560b514c-5c3f-4610-b5ea-04bb7cc15403','640053ff-e497-4072-95be-347f4216cdd2','d8e8d80a-3669-46ad-9feb-6d522a04ea6f','205',2,'shared',5000,1,0),('56e26d08-af66-4413-b176-5bb3a9fdd650','8cf6f035-79cd-46b3-80ec-56ba2630a8d3','60cd5e95-6582-44cb-a1a6-3cb58306bbe2','101',2,'shared',5000,1,0),('5841ea3f-2d22-4d7a-8987-77fab3d74d37','b09d4218-d226-4a47-886d-be6a63ae4d59','a00cd61d-3737-4a28-8d68-9cb8e7660c68','101',2,'shared',5000,1,0),('58f6104b-57f6-4887-85b3-2495220e9085','8b5487da-d571-4348-8854-10535721083f','ce82a346-bced-4cf7-ab90-76c6d80c0df5','403',2,'shared',5000,1,0),('5f282d39-631d-4070-a706-dec46b744a1c','640053ff-e497-4072-95be-347f4216cdd2','76c4eea7-0fb7-4533-b32f-c13d8af59d85','105',2,'shared',5000,1,0),('5ffac819-844d-44bf-ac67-fc009b3442c1','8b5487da-d571-4348-8854-10535721083f','39e24db4-3986-4dc2-a599-35d46c42378e','303',2,'shared',5000,1,0),('61b6eff9-4921-4a4d-8a32-ebeea7f20b6a','8cf6f035-79cd-46b3-80ec-56ba2630a8d3','3fef8e1a-282c-4a32-9582-10d9180f9f78','401',2,'shared',5000,1,0),('62d95041-fc34-45e6-8def-816f52b99dd0','8cf6f035-79cd-46b3-80ec-56ba2630a8d3','60cd5e95-6582-44cb-a1a6-3cb58306bbe2','103',2,'shared',5000,1,0),('62f2ca31-d260-4635-8010-12718b1b9f85','a0aad05d-968c-4bc1-9285-0bbe275d8193','819abfc3-d939-4a85-aff9-972583e1f32e','101',2,'shared',5000,1,0),('65d40ab3-1f4b-4291-8461-a42939a1a56d','8b5487da-d571-4348-8854-10535721083f','e5e15560-00c1-4991-8cec-5e245b50d57b','104',2,'shared',5000,1,0),('69d45fb6-02d4-4d52-a18b-caf0b23d0e66','8cf6f035-79cd-46b3-80ec-56ba2630a8d3','41601982-58c9-4d5b-b2ea-ecae14663ed3','302',2,'shared',5000,1,0),('7236db4b-61ba-4fb6-b392-25f6862f902c','8b5487da-d571-4348-8854-10535721083f','e5e15560-00c1-4991-8cec-5e245b50d57b','103',2,'shared',5000,1,0),('72bf185d-a327-43e2-bf9d-118719c20928','a0aad05d-968c-4bc1-9285-0bbe275d8193','71c0c10a-69a0-43a8-8463-a4829fc1efc8','205',2,'shared',5000,1,0),('734a513a-3ca3-4704-8d3a-da311ff31f51','8b5487da-d571-4348-8854-10535721083f','e5e15560-00c1-4991-8cec-5e245b50d57b','101',2,'shared',5000,1,0),('7415db6e-8acc-492a-811c-abeae477f29e','8b5487da-d571-4348-8854-10535721083f','39e24db4-3986-4dc2-a599-35d46c42378e','305',2,'shared',5000,1,0),('752d65eb-d49f-4c28-8512-0ecee41f5f25','8cf6f035-79cd-46b3-80ec-56ba2630a8d3','3fef8e1a-282c-4a32-9582-10d9180f9f78','405',2,'shared',5000,1,0),('7f544aa6-b84e-4f6c-9caf-fecd9800722c','67bd3921-3085-4ae2-9e12-e838ded07279','52dae285-9a41-4972-bd29-a6bfc3419f26','204',2,'shared',5000,1,0),('836a86e0-001a-47af-8ceb-e26f1c7ac9b3','a0aad05d-968c-4bc1-9285-0bbe275d8193','819abfc3-d939-4a85-aff9-972583e1f32e','103',2,'shared',5000,1,0),('83e58dc0-6e73-44ae-8c16-37740e20267f','b09d4218-d226-4a47-886d-be6a63ae4d59','4d452598-b1c5-40d9-bdd5-81c85c633478','405',2,'shared',5000,1,0),('844ca5b5-e575-473a-ae76-391efd9b9024','b09d4218-d226-4a47-886d-be6a63ae4d59','b019dcac-107e-407b-8a70-25b641f038cc','204',2,'shared',5000,1,0),('88d21508-7171-447c-85a6-3bb5da187b8e','8cf6f035-79cd-46b3-80ec-56ba2630a8d3','3fef8e1a-282c-4a32-9582-10d9180f9f78','402',2,'shared',5000,1,0),('8ab85d44-5aa7-4c9e-aa46-ceb83924bc88','67bd3921-3085-4ae2-9e12-e838ded07279','52dae285-9a41-4972-bd29-a6bfc3419f26','205',2,'shared',5000,1,0),('8f51697f-e2e2-4e7b-89bf-6742e7c46d2f','a0aad05d-968c-4bc1-9285-0bbe275d8193','548d1b2a-b389-435d-86fb-8bcfbb57a1cb','405',2,'shared',5000,1,0),('9afe0263-727e-47d2-88ea-2c24690711cf','67bd3921-3085-4ae2-9e12-e838ded07279','dd6e526a-823c-49f1-b5d7-c4cec085f2ba','402',2,'shared',5000,1,0),('9d69a19a-1ad1-4c62-bdc8-37eda561ad9c','8cf6f035-79cd-46b3-80ec-56ba2630a8d3','3cba291a-c8d7-40ca-9b24-35de611c92ae','205',2,'shared',5000,1,0),('9efe12e6-ba41-46ae-85d5-cda56dfff936','b09d4218-d226-4a47-886d-be6a63ae4d59','25b0ab2c-3bf8-435f-bbad-112789900e1c','302',2,'shared',5000,1,0),('9fddd758-c321-4754-8e5c-9920774f5c06','67bd3921-3085-4ae2-9e12-e838ded07279','051d8ced-0c75-4650-8860-204c9e57e48b','104',2,'shared',5000,1,0),('9fee26e0-05f9-4ff5-8057-97ceacc92406','a0aad05d-968c-4bc1-9285-0bbe275d8193','548d1b2a-b389-435d-86fb-8bcfbb57a1cb','401',2,'shared',5000,1,0),('a129941b-bc0f-46ea-a2a6-7ef68990df1b','8b5487da-d571-4348-8854-10535721083f','39e24db4-3986-4dc2-a599-35d46c42378e','302',2,'shared',5000,1,0),('a3ec1413-7475-4c1f-8f81-938acb6cf181','b09d4218-d226-4a47-886d-be6a63ae4d59','4d452598-b1c5-40d9-bdd5-81c85c633478','404',2,'shared',5000,1,0),('a4119bf6-116f-4a1a-89f6-6bd9e0f4f000','b09d4218-d226-4a47-886d-be6a63ae4d59','4d452598-b1c5-40d9-bdd5-81c85c633478','401',2,'shared',5000,1,0),('a4bf1ed7-a499-4beb-af21-d7e604530434','b09d4218-d226-4a47-886d-be6a63ae4d59','a00cd61d-3737-4a28-8d68-9cb8e7660c68','102',2,'shared',5000,1,0),('ad9a4e57-e264-44cf-b80e-a416d666ae0b','67bd3921-3085-4ae2-9e12-e838ded07279','dd6e526a-823c-49f1-b5d7-c4cec085f2ba','401',2,'shared',5000,1,0),('afcf1e3e-8892-4076-a9df-17184b1f11d6','a0aad05d-968c-4bc1-9285-0bbe275d8193','819abfc3-d939-4a85-aff9-972583e1f32e','102',2,'shared',5000,1,0),('b17532b7-0719-4786-b0ad-bb4f5c1e55a9','640053ff-e497-4072-95be-347f4216cdd2','d8e8d80a-3669-46ad-9feb-6d522a04ea6f','204',2,'shared',5000,1,0),('b2450545-f308-4950-bbcf-42e8ad9d35b0','a0aad05d-968c-4bc1-9285-0bbe275d8193','71c0c10a-69a0-43a8-8463-a4829fc1efc8','202',2,'shared',5000,1,0),('b2ad7889-465d-4eec-8b00-fbfe03392bb5','b09d4218-d226-4a47-886d-be6a63ae4d59','4d452598-b1c5-40d9-bdd5-81c85c633478','403',2,'shared',5000,1,0),('b4d3bc32-f033-44ae-9950-564a7c5ad086','640053ff-e497-4072-95be-347f4216cdd2','ba47609d-dbbb-4de2-8934-f06edab3fb37','301',2,'shared',5000,1,0),('b4d94943-d1c0-48bc-91b8-5982d8da40b8','a0aad05d-968c-4bc1-9285-0bbe275d8193','548d1b2a-b389-435d-86fb-8bcfbb57a1cb','404',2,'shared',5000,1,0),('b7722837-8a14-48ff-b568-cdfd074a03c8','8cf6f035-79cd-46b3-80ec-56ba2630a8d3','41601982-58c9-4d5b-b2ea-ecae14663ed3','303',2,'shared',5000,1,0),('bb3e8176-05c7-4651-8bd2-20f3abd78910','640053ff-e497-4072-95be-347f4216cdd2','76c4eea7-0fb7-4533-b32f-c13d8af59d85','101',2,'shared',5000,1,0),('bbf4658d-52c9-480b-ab86-febd28772b0f','8b5487da-d571-4348-8854-10535721083f','2d249a8f-8427-4369-82de-6d623dc0ca87','205',2,'shared',5000,1,0),('bd8f9582-d719-4eaa-99ee-10cbe7bf29d4','640053ff-e497-4072-95be-347f4216cdd2','ba47609d-dbbb-4de2-8934-f06edab3fb37','303',2,'shared',5000,1,0),('bf39e2ba-64b8-4804-a041-c4a954e48038','a0aad05d-968c-4bc1-9285-0bbe275d8193','819abfc3-d939-4a85-aff9-972583e1f32e','104',2,'shared',5000,1,0),('c02439b9-dec5-499d-ac0d-7a995c3a64ad','b09d4218-d226-4a47-886d-be6a63ae4d59','b019dcac-107e-407b-8a70-25b641f038cc','201',2,'shared',5000,1,0),('c05e3a88-1870-452a-b5f2-39b2a9571175','640053ff-e497-4072-95be-347f4216cdd2','ba47609d-dbbb-4de2-8934-f06edab3fb37','302',2,'shared',5000,1,0),('c2e26f19-efef-4528-be57-afe689b3fc1d','8cf6f035-79cd-46b3-80ec-56ba2630a8d3','3cba291a-c8d7-40ca-9b24-35de611c92ae','201',2,'shared',5000,1,0),('c5853041-de74-4118-904f-277bb6e88cae','67bd3921-3085-4ae2-9e12-e838ded07279','f282f214-c1d6-4003-a48f-ad0f029772b0','302',2,'shared',5000,1,0),('c6c77ea9-24d9-4cb6-967d-e48a25ddfd1d','8b5487da-d571-4348-8854-10535721083f','e5e15560-00c1-4991-8cec-5e245b50d57b','105',2,'shared',5000,1,0),('c9b65965-03e5-4a25-9af8-3f652d910373','67bd3921-3085-4ae2-9e12-e838ded07279','051d8ced-0c75-4650-8860-204c9e57e48b','102',2,'shared',5000,1,0),('cc14dde7-2e22-45cf-b3b0-8975b656c923','67bd3921-3085-4ae2-9e12-e838ded07279','051d8ced-0c75-4650-8860-204c9e57e48b','103',2,'shared',5000,1,0),('cc8b2b72-d8c4-4b55-b32f-3341cfe692cf','640053ff-e497-4072-95be-347f4216cdd2','ab48ab9f-b57e-462d-94b4-475991f250a4','401',2,'shared',5000,1,0),('cca1314c-14f7-4380-8d10-1ff6b013db33','a0aad05d-968c-4bc1-9285-0bbe275d8193','548d1b2a-b389-435d-86fb-8bcfbb57a1cb','402',2,'shared',5000,1,0),('d2e0acfb-827c-45b2-83e6-bb87285fb7a0','b09d4218-d226-4a47-886d-be6a63ae4d59','25b0ab2c-3bf8-435f-bbad-112789900e1c','305',2,'shared',5000,1,0),('d435298b-3772-4682-96cd-930ce0b9a442','8cf6f035-79cd-46b3-80ec-56ba2630a8d3','41601982-58c9-4d5b-b2ea-ecae14663ed3','301',2,'shared',5000,1,0),('d4da7460-245c-4b4c-9cef-3685b5312204','8b5487da-d571-4348-8854-10535721083f','2d249a8f-8427-4369-82de-6d623dc0ca87','201',2,'shared',5000,1,0),('d5d6419f-c905-4ef3-ad4b-c27cd98633c8','640053ff-e497-4072-95be-347f4216cdd2','d8e8d80a-3669-46ad-9feb-6d522a04ea6f','203',2,'shared',5000,1,0),('d6bec44c-f07e-4d32-81ce-20f4914a52a7','8b5487da-d571-4348-8854-10535721083f','ce82a346-bced-4cf7-ab90-76c6d80c0df5','401',2,'shared',5000,1,0),('d7195c03-4bec-4233-afac-1b829d124ff9','a0aad05d-968c-4bc1-9285-0bbe275d8193','71c0c10a-69a0-43a8-8463-a4829fc1efc8','201',2,'shared',5000,1,0),('d9bdb5c6-af0c-461b-b96d-e5df09344abe','640053ff-e497-4072-95be-347f4216cdd2','76c4eea7-0fb7-4533-b32f-c13d8af59d85','102',2,'shared',5000,1,0),('d9eb0904-1f77-4df7-8da7-ea2955af9ac1','640053ff-e497-4072-95be-347f4216cdd2','d8e8d80a-3669-46ad-9feb-6d522a04ea6f','202',2,'shared',5000,1,0),('dba62815-05d2-47d7-b2f5-f828e5136c73','8b5487da-d571-4348-8854-10535721083f','39e24db4-3986-4dc2-a599-35d46c42378e','304',2,'shared',5000,1,0),('ddc42dd0-2334-4eb1-9fa7-d60a720d4b02','b09d4218-d226-4a47-886d-be6a63ae4d59','a00cd61d-3737-4a28-8d68-9cb8e7660c68','103',2,'shared',5000,1,0),('e1a41561-ebad-4e60-9091-84b6574ffa3e','8b5487da-d571-4348-8854-10535721083f','ce82a346-bced-4cf7-ab90-76c6d80c0df5','404',2,'shared',5000,1,0),('e5ee5a70-5bf9-42b1-9cb4-8a5c31e0b955','67bd3921-3085-4ae2-9e12-e838ded07279','52dae285-9a41-4972-bd29-a6bfc3419f26','203',2,'shared',5000,1,0),('eb310b0e-14f4-497c-80ae-0173fdf5a77a','a0aad05d-968c-4bc1-9285-0bbe275d8193','74193ed4-a8a0-4db5-a4a8-0932a4e01148','303',2,'shared',5000,1,0),('ec474f6b-de02-4547-809e-62a1b1e05c77','b09d4218-d226-4a47-886d-be6a63ae4d59','b019dcac-107e-407b-8a70-25b641f038cc','202',2,'shared',5000,1,0),('ecae95e9-40e5-4d98-9e63-259390c940f3','a0aad05d-968c-4bc1-9285-0bbe275d8193','74193ed4-a8a0-4db5-a4a8-0932a4e01148','301',2,'shared',5000,1,0),('f27e8987-9f01-406b-9f79-402a03182dd2','8cf6f035-79cd-46b3-80ec-56ba2630a8d3','3cba291a-c8d7-40ca-9b24-35de611c92ae','202',2,'shared',5000,1,0),('f3d7090d-5b5c-4921-b591-b634db2c41ff','67bd3921-3085-4ae2-9e12-e838ded07279','051d8ced-0c75-4650-8860-204c9e57e48b','101',2,'shared',5000,1,0),('f4ea0021-0834-40a0-96ab-2ffd62cd48b0','b09d4218-d226-4a47-886d-be6a63ae4d59','a00cd61d-3737-4a28-8d68-9cb8e7660c68','104',2,'shared',5000,1,0),('f7031a54-6581-4e7d-95aa-476e73097242','640053ff-e497-4072-95be-347f4216cdd2','ab48ab9f-b57e-462d-94b4-475991f250a4','402',2,'shared',5000,1,0),('f8fbf5a0-54d7-4e54-86db-282ba22ec181','8b5487da-d571-4348-8854-10535721083f','ce82a346-bced-4cf7-ab90-76c6d80c0df5','402',2,'shared',5000,1,0),('f9527ee4-dc99-427f-a86a-81071f8b9be1','67bd3921-3085-4ae2-9e12-e838ded07279','dd6e526a-823c-49f1-b5d7-c4cec085f2ba','405',2,'shared',5000,1,0),('f9b23028-3f91-435f-a211-d8e1889a7dbb','a0aad05d-968c-4bc1-9285-0bbe275d8193','819abfc3-d939-4a85-aff9-972583e1f32e','105',2,'shared',5000,1,0),('fc53de53-83a2-4214-aacc-45f1740f4975','640053ff-e497-4072-95be-347f4216cdd2','76c4eea7-0fb7-4533-b32f-c13d8af59d85','104',2,'shared',5000,1,0);
/*!40000 ALTER TABLE `rooms` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `students`
--

DROP TABLE IF EXISTS `students`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `students` (
  `id` varchar(50) NOT NULL,
  `name` varchar(100) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `mobile` varchar(20) DEFAULT NULL,
  `parent_name` varchar(100) DEFAULT NULL,
  `parent_mobile` varchar(20) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `aadhar_number` varchar(30) DEFAULT NULL,
  `college_id` varchar(50) DEFAULT NULL,
  `room_id` varchar(50) DEFAULT NULL,
  `admission_date` varchar(20) DEFAULT NULL,
  `monthly_fee` float DEFAULT NULL,
  `user_id` varchar(50) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT NULL,
  `registration_day` int(11) DEFAULT NULL,
  `gov_id_url` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `students`
--

LOCK TABLES `students` WRITE;
/*!40000 ALTER TABLE `students` DISABLE KEYS */;
INSERT INTO `students` VALUES ('25c588ad-c778-4f9d-98bc-50a4b86e9d6d','Priya Patel','priya@student.com','9876543212','Mr. Patel','9876543213','Mumbai',NULL,'STU002','02420448-d28d-416b-8bac-d599eb578bef',NULL,5000,'3db84c23-2d8b-422e-9246-1fb78e1c14a3','2026-03-25 09:45:23',1,NULL,NULL),('bbe2e2a8-cef2-498a-9eba-25dd9ca77381','AKASH KUMAR','akash109saini@gmail.com','07065544336','akash','07065544336','LOCO SHE OPP. POWER HOUSE','','','0139e0d8-8550-4243-bf54-d222f5d382e2','2025-06-05',5000,'c0e68969-1ba1-4e10-b248-b99f86062c44','2026-03-25 16:27:09',1,5,NULL);
/*!40000 ALTER TABLE `students` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `users` (
  `id` varchar(50) NOT NULL,
  `email` varchar(100) DEFAULT NULL,
  `name` varchar(100) DEFAULT NULL,
  `role` varchar(20) DEFAULT NULL,
  `password_hash` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT NULL,
  `force_password_change` tinyint(1) DEFAULT NULL,
  `student_id` varchar(50) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ix_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES ('3db84c23-2d8b-422e-9246-1fb78e1c14a3','priya@student.com','Priya Patel','student','$2b$12$Aj2f1M6mUqm34v1l.7JHC.8X2vacifSzUYP4MdJfpFAXKBP4mWjHW','2026-03-25 09:45:23',1,0,'25c588ad-c778-4f9d-98bc-50a4b86e9d6d'),('5a2a81f6-7797-4f1f-85b1-a89a4a5d5e7e','admin@hms.com','Admin User','admin','$2b$12$UIen0c6jSfIF4rVbNbP74usHgs3yIg16V0X27j7NUnRUugqBudmvS','2026-03-25 09:45:23',1,0,NULL),('c0e68969-1ba1-4e10-b248-b99f86062c44','akash109saini@gmail.com','AKASH KUMAR','student','$2b$12$dJ.rOqiSvrpTWQTd6QXrv.NRV.648.mJV66F26n1HsEdV5nJL70aa','2026-03-25 16:27:09',1,0,'bbe2e2a8-cef2-498a-9eba-25dd9ca77381'),('d72af232-70fe-4463-a91e-a2eacdfed872','rahul@student.com','Rahul Sharma','student','$2b$12$qrKcnzaA7mHyxodsMUzN6..5/hBPhI9yKQUmvAfDZOp.RvdNTunKK','2026-03-25 09:45:23',1,0,'c0ce4305-50c5-4599-a155-1a606afc9f07');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-03-26  0:09:17
