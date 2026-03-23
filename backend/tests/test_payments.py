"""
Payment Management API Tests for HMS
Tests: Admin Payment Dashboard, Student Payment View, Record Payment
"""
import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://hostel-mgmt-hub.preview.emergentagent.com')

# Test credentials
ADMIN_EMAIL = "admin@hms.com"
ADMIN_PASSWORD = "admin123"
STUDENT_EMAIL = "rahul@student.com"
STUDENT_PASSWORD = "student123"


class TestAuth:
    """Authentication tests"""
    
    def test_admin_login(self):
        """Test admin login returns token and user info"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD
        })
        assert response.status_code == 200, f"Admin login failed: {response.text}"
        data = response.json()
        assert "token" in data
        assert data["user"]["role"] == "admin"
        assert data["user"]["email"] == ADMIN_EMAIL
        print(f"Admin login successful: {data['user']['name']}")
    
    def test_student_login(self):
        """Test student login returns token and user info"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": STUDENT_EMAIL,
            "password": STUDENT_PASSWORD
        })
        assert response.status_code == 200, f"Student login failed: {response.text}"
        data = response.json()
        assert "token" in data
        assert data["user"]["role"] == "student"
        assert data["user"]["email"] == STUDENT_EMAIL
        assert "student_id" in data["user"]
        print(f"Student login successful: {data['user']['name']}")


@pytest.fixture
def admin_token():
    """Get admin authentication token"""
    response = requests.post(f"{BASE_URL}/api/auth/login", json={
        "email": ADMIN_EMAIL,
        "password": ADMIN_PASSWORD
    })
    if response.status_code == 200:
        return response.json()["token"]
    pytest.skip("Admin authentication failed")


@pytest.fixture
def student_token():
    """Get student authentication token"""
    response = requests.post(f"{BASE_URL}/api/auth/login", json={
        "email": STUDENT_EMAIL,
        "password": STUDENT_PASSWORD
    })
    if response.status_code == 200:
        return response.json()["token"]
    pytest.skip("Student authentication failed")


class TestAdminPaymentDashboard:
    """Admin Payment Dashboard API tests"""
    
    def test_get_payment_dashboard(self, admin_token):
        """Test GET /api/payments/dashboard returns correct structure"""
        response = requests.get(
            f"{BASE_URL}/api/payments/dashboard",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 200, f"Dashboard request failed: {response.text}"
        data = response.json()
        
        # Verify structure
        assert "current_month" in data
        assert "current_year" in data
        assert "month_name" in data
        assert "summary" in data
        assert "students" in data
        
        # Verify summary fields
        summary = data["summary"]
        assert "total_students" in summary
        assert "overdue" in summary
        assert "upcoming" in summary
        assert "paid" in summary
        assert "total_expected" in summary
        assert "total_collected" in summary
        assert "collection_rate" in summary
        
        print(f"Dashboard: {data['month_name']} {data['current_year']}")
        print(f"Summary: {summary['total_students']} students, {summary['paid']} paid, {summary['overdue']} overdue")
    
    def test_dashboard_student_data(self, admin_token):
        """Test dashboard returns correct student payment data"""
        response = requests.get(
            f"{BASE_URL}/api/payments/dashboard",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        
        # Verify students array
        assert len(data["students"]) > 0, "No students in dashboard"
        
        # Check first student has required fields
        student = data["students"][0]
        required_fields = [
            "student_id", "student_name", "email", "mobile",
            "due_day", "monthly_fee", "status", "status_message"
        ]
        for field in required_fields:
            assert field in student, f"Missing field: {field}"
        
        # Verify status is one of expected values
        assert student["status"] in ["overdue", "upcoming", "paid"], f"Invalid status: {student['status']}"
        
        print(f"First student: {student['student_name']} - {student['status']}")
    
    def test_dashboard_requires_admin(self, student_token):
        """Test dashboard requires admin role"""
        response = requests.get(
            f"{BASE_URL}/api/payments/dashboard",
            headers={"Authorization": f"Bearer {student_token}"}
        )
        assert response.status_code == 403, "Dashboard should require admin access"


class TestStudentPaymentView:
    """Student Payment View API tests"""
    
    def test_get_student_payments(self, student_token):
        """Test GET /api/student/payments returns correct structure"""
        response = requests.get(
            f"{BASE_URL}/api/student/payments",
            headers={"Authorization": f"Bearer {student_token}"}
        )
        assert response.status_code == 200, f"Student payments request failed: {response.text}"
        data = response.json()
        
        # Verify structure
        assert "student_name" in data
        assert "monthly_fee" in data
        assert "due_day" in data
        assert "current_month" in data
        assert "next_due" in data
        assert "payment_history" in data
        assert "total_paid" in data
        
        print(f"Student: {data['student_name']}")
        print(f"Monthly Fee: {data['monthly_fee']}, Due Day: {data['due_day']}")
    
    def test_current_month_data(self, student_token):
        """Test current month payment data structure"""
        response = requests.get(
            f"{BASE_URL}/api/student/payments",
            headers={"Authorization": f"Bearer {student_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        
        current_month = data["current_month"]
        assert "month" in current_month
        assert "year" in current_month
        assert "month_name" in current_month
        assert "status" in current_month
        assert "is_paid" in current_month
        
        # Status should be valid
        assert current_month["status"] in ["overdue", "upcoming", "paid"]
        
        print(f"Current Month: {current_month['month_name']} - {current_month['status']}")
    
    def test_next_due_data(self, student_token):
        """Test next due date data structure"""
        response = requests.get(
            f"{BASE_URL}/api/student/payments",
            headers={"Authorization": f"Bearer {student_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        
        next_due = data["next_due"]
        assert "date" in next_due
        assert "days_remaining" in next_due
        assert "message" in next_due
        
        print(f"Next Due: {next_due['date']} ({next_due['message']})")
    
    def test_student_payments_requires_auth(self):
        """Test student payments requires authentication"""
        response = requests.get(f"{BASE_URL}/api/student/payments")
        assert response.status_code in [401, 403], "Should require authentication"


class TestRecordPayment:
    """Record Payment API tests"""
    
    def test_record_payment_requires_admin(self, student_token):
        """Test record payment requires admin role"""
        response = requests.post(
            f"{BASE_URL}/api/payments/record",
            headers={"Authorization": f"Bearer {student_token}"},
            json={
                "student_id": "test-id",
                "amount": 5000,
                "for_month": 3,
                "for_year": 2026,
                "payment_method": "cash"
            }
        )
        assert response.status_code == 403, "Record payment should require admin access"
    
    def test_record_payment_invalid_student(self, admin_token):
        """Test record payment with invalid student ID"""
        response = requests.post(
            f"{BASE_URL}/api/payments/record",
            headers={"Authorization": f"Bearer {admin_token}"},
            json={
                "student_id": "invalid-student-id",
                "amount": 5000,
                "for_month": 3,
                "for_year": 2026,
                "payment_method": "cash"
            }
        )
        assert response.status_code == 404, "Should return 404 for invalid student"


class TestPaymentArchive:
    """Payment Archive API tests"""
    
    def test_get_archive(self, admin_token):
        """Test GET /api/payments/archive returns correct structure"""
        response = requests.get(
            f"{BASE_URL}/api/payments/archive?year=2026",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 200, f"Archive request failed: {response.text}"
        data = response.json()
        
        assert "total_payments" in data
        assert "total_amount" in data
        assert "monthly_summary" in data
        assert "payments" in data
        
        print(f"Archive: {data['total_payments']} payments, total: {data['total_amount']}")
    
    def test_archive_requires_admin(self, student_token):
        """Test archive requires admin role"""
        response = requests.get(
            f"{BASE_URL}/api/payments/archive",
            headers={"Authorization": f"Bearer {student_token}"}
        )
        assert response.status_code == 403, "Archive should require admin access"


class TestStudentPaymentHistory:
    """Student Payment History API tests"""
    
    def test_get_student_history(self, admin_token):
        """Test GET /api/payments/student/{id}/history"""
        # First get a student ID from dashboard
        dashboard_response = requests.get(
            f"{BASE_URL}/api/payments/dashboard",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert dashboard_response.status_code == 200
        students = dashboard_response.json()["students"]
        assert len(students) > 0
        
        student_id = students[0]["student_id"]
        
        # Get history
        response = requests.get(
            f"{BASE_URL}/api/payments/student/{student_id}/history",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 200, f"History request failed: {response.text}"
        data = response.json()
        
        assert "student" in data
        assert "current_status" in data
        assert "total_paid" in data
        assert "payment_count" in data
        assert "payments" in data
        
        print(f"History for {data['student']['name']}: {data['payment_count']} payments, total: {data['total_paid']}")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
