#!/usr/bin/env python3
"""
HMS Backend API Testing Suite
Tests all API endpoints for the Hostel Management System
"""

import requests
import sys
import json
from datetime import datetime, timedelta
from typing import Dict, Any, Optional

class HMSAPITester:
    def __init__(self, base_url: str = "https://hostel-mgmt-hub.preview.emergentagent.com"):
        self.base_url = base_url
        self.admin_token = None
        self.student_token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []
        self.student_id = None
        self.building_id = None
        self.room_id = None
        self.fee_id = None
        self.leave_id = None

    def log_test(self, name: str, success: bool, details: str = ""):
        """Log test result"""
        self.tests_run += 1
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} - {name}")
        if details:
            print(f"    {details}")
        
        if success:
            self.tests_passed += 1
        else:
            self.failed_tests.append({"test": name, "details": details})

    def make_request(self, method: str, endpoint: str, data: Optional[Dict] = None, 
                    token: Optional[str] = None, expected_status: int = 200) -> tuple[bool, Dict]:
        """Make HTTP request and return success status and response data"""
        url = f"{self.base_url}/api/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        
        if token:
            headers['Authorization'] = f'Bearer {token}'

        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=30)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=30)
            else:
                return False, {"error": f"Unsupported method: {method}"}

            success = response.status_code == expected_status
            try:
                response_data = response.json()
            except:
                response_data = {"status_code": response.status_code, "text": response.text}

            return success, response_data

        except requests.exceptions.RequestException as e:
            return False, {"error": str(e)}

    def test_seed_data(self):
        """Test seeding demo data"""
        print("\n🌱 Testing Seed Data...")
        success, response = self.make_request('POST', 'seed', expected_status=200)
        
        if success:
            self.log_test("Seed Data", True, "Demo data seeded successfully")
            return True
        else:
            # Check if already seeded
            if "already seeded" in str(response.get('detail', '')).lower():
                self.log_test("Seed Data", True, "Data already seeded")
                return True
            else:
                self.log_test("Seed Data", False, f"Failed: {response}")
                return False

    def test_admin_login(self):
        """Test admin login"""
        print("\n🔐 Testing Admin Authentication...")
        
        login_data = {
            "email": "admin@hms.com",
            "password": "admin123"
        }
        
        success, response = self.make_request('POST', 'auth/login', login_data)
        
        if success and 'token' in response:
            self.admin_token = response['token']
            self.log_test("Admin Login", True, f"Token received for {response['user']['email']}")
            return True
        else:
            self.log_test("Admin Login", False, f"Failed: {response}")
            return False

    def test_student_login(self):
        """Test student login"""
        print("\n👨‍🎓 Testing Student Authentication...")
        
        login_data = {
            "email": "rahul@student.com",
            "password": "student123"
        }
        
        success, response = self.make_request('POST', 'auth/login', login_data)
        
        if success and 'token' in response:
            self.student_token = response['token']
            self.log_test("Student Login", True, f"Token received for {response['user']['email']}")
            return True
        else:
            self.log_test("Student Login", False, f"Failed: {response}")
            return False

    def test_auth_me(self):
        """Test getting current user info"""
        print("\n👤 Testing Auth Me...")
        
        success, response = self.make_request('GET', 'auth/me', token=self.admin_token)
        
        if success and 'email' in response:
            self.log_test("Auth Me", True, f"User info retrieved: {response['email']}")
            return True
        else:
            self.log_test("Auth Me", False, f"Failed: {response}")
            return False

    def test_dashboard_stats(self):
        """Test dashboard statistics"""
        print("\n📊 Testing Dashboard Stats...")
        
        success, response = self.make_request('GET', 'dashboard/stats', token=self.admin_token)
        
        if success and 'total_students' in response:
            self.log_test("Dashboard Stats", True, 
                         f"Stats: {response['total_students']} students, {response['total_rooms']} rooms")
            return True
        else:
            self.log_test("Dashboard Stats", False, f"Failed: {response}")
            return False

    def test_students_crud(self):
        """Test student CRUD operations"""
        print("\n👥 Testing Students CRUD...")
        
        # Get students
        success, response = self.make_request('GET', 'students', token=self.admin_token)
        if success and isinstance(response, list):
            self.log_test("Get Students", True, f"Retrieved {len(response)} students")
            if response:
                self.student_id = response[0]['id']
        else:
            self.log_test("Get Students", False, f"Failed: {response}")
            return False

        # Get specific student
        if self.student_id:
            success, response = self.make_request('GET', f'students/{self.student_id}', token=self.admin_token)
            if success and 'name' in response:
                self.log_test("Get Student by ID", True, f"Retrieved student: {response['name']}")
            else:
                self.log_test("Get Student by ID", False, f"Failed: {response}")

        return True

    def test_buildings_and_rooms(self):
        """Test buildings and rooms"""
        print("\n🏢 Testing Buildings and Rooms...")
        
        # Get buildings
        success, response = self.make_request('GET', 'buildings', token=self.admin_token)
        if success and isinstance(response, list):
            self.log_test("Get Buildings", True, f"Retrieved {len(response)} buildings")
            if response:
                self.building_id = response[0]['id']
        else:
            self.log_test("Get Buildings", False, f"Failed: {response}")
            return False

        # Get rooms
        success, response = self.make_request('GET', 'rooms', token=self.admin_token)
        if success and isinstance(response, list):
            self.log_test("Get Rooms", True, f"Retrieved {len(response)} rooms")
            if response:
                self.room_id = response[0]['id']
        else:
            self.log_test("Get Rooms", False, f"Failed: {response}")

        # Get floors
        success, response = self.make_request('GET', 'floors', token=self.admin_token)
        if success and isinstance(response, list):
            self.log_test("Get Floors", True, f"Retrieved {len(response)} floors")
        else:
            self.log_test("Get Floors", False, f"Failed: {response}")

        return True

    def test_fees_management(self):
        """Test fee management"""
        print("\n💰 Testing Fee Management...")
        
        # Get fees
        success, response = self.make_request('GET', 'fees', token=self.admin_token)
        if success and isinstance(response, list):
            self.log_test("Get Fees", True, f"Retrieved {len(response)} fees")
            if response:
                self.fee_id = response[0]['id']
        else:
            self.log_test("Get Fees", False, f"Failed: {response}")

        # Get fee dues
        success, response = self.make_request('GET', 'fees/dues', token=self.admin_token)
        if success and 'pending_count' in response:
            self.log_test("Get Fee Dues", True, 
                         f"Pending: {response['pending_count']}, Overdue: {response['overdue_count']}")
        else:
            self.log_test("Get Fee Dues", False, f"Failed: {response}")

        return True

    def test_attendance(self):
        """Test attendance management"""
        print("\n📅 Testing Attendance...")
        
        # Get attendance
        success, response = self.make_request('GET', 'attendance', token=self.admin_token)
        if success and isinstance(response, list):
            self.log_test("Get Attendance", True, f"Retrieved {len(response)} attendance records")
        else:
            self.log_test("Get Attendance", False, f"Failed: {response}")

        # Get attendance report
        success, response = self.make_request('GET', 'attendance/report', token=self.admin_token)
        if success and 'total_students' in response:
            self.log_test("Attendance Report", True, 
                         f"Total: {response['total_students']}, Present: {response['present']}")
        else:
            self.log_test("Attendance Report", False, f"Failed: {response}")

        return True

    def test_mess_menu(self):
        """Test mess menu management"""
        print("\n🍽️ Testing Mess Menu...")
        
        success, response = self.make_request('GET', 'mess-menu', token=self.admin_token)
        if success and isinstance(response, list):
            self.log_test("Get Mess Menu", True, f"Retrieved {len(response)} menu items")
        else:
            self.log_test("Get Mess Menu", False, f"Failed: {response}")

        return True

    def test_leaves_management(self):
        """Test leave management"""
        print("\n📝 Testing Leave Management...")
        
        success, response = self.make_request('GET', 'leaves', token=self.admin_token)
        if success and isinstance(response, list):
            self.log_test("Get Leaves", True, f"Retrieved {len(response)} leave requests")
            if response:
                self.leave_id = response[0]['id']
        else:
            self.log_test("Get Leaves", False, f"Failed: {response}")

        return True

    def test_notifications(self):
        """Test notifications"""
        print("\n🔔 Testing Notifications...")
        
        success, response = self.make_request('GET', 'notifications', token=self.admin_token)
        if success and isinstance(response, list):
            self.log_test("Get Notifications", True, f"Retrieved {len(response)} notifications")
        else:
            self.log_test("Get Notifications", False, f"Failed: {response}")

        return True

    def test_unauthorized_access(self):
        """Test unauthorized access"""
        print("\n🚫 Testing Unauthorized Access...")
        
        # Try to access protected endpoint without token
        success, response = self.make_request('GET', 'students', expected_status=401)
        if not success and response.get('status_code') == 401:
            self.log_test("Unauthorized Access", True, "Correctly blocked unauthorized access")
        else:
            self.log_test("Unauthorized Access", False, "Should have blocked unauthorized access")

        return True

    def run_all_tests(self):
        """Run all tests"""
        print("🏥 Starting HMS Backend API Tests")
        print("=" * 50)
        
        # Test sequence
        tests = [
            self.test_seed_data,
            self.test_admin_login,
            self.test_student_login,
            self.test_auth_me,
            self.test_dashboard_stats,
            self.test_students_crud,
            self.test_buildings_and_rooms,
            self.test_fees_management,
            self.test_attendance,
            self.test_mess_menu,
            self.test_leaves_management,
            self.test_notifications,
            self.test_unauthorized_access,
        ]

        for test in tests:
            try:
                test()
            except Exception as e:
                self.log_test(test.__name__, False, f"Exception: {str(e)}")

        # Print summary
        print("\n" + "=" * 50)
        print(f"📊 Test Summary:")
        print(f"   Total Tests: {self.tests_run}")
        print(f"   Passed: {self.tests_passed}")
        print(f"   Failed: {len(self.failed_tests)}")
        print(f"   Success Rate: {(self.tests_passed/self.tests_run*100):.1f}%")

        if self.failed_tests:
            print(f"\n❌ Failed Tests:")
            for test in self.failed_tests:
                print(f"   - {test['test']}: {test['details']}")

        return self.tests_passed == self.tests_run

def main():
    """Main test runner"""
    tester = HMSAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())