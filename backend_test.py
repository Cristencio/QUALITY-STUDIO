import requests
import sys
import json
from datetime import datetime

class QualityStudioAPITester:
    def __init__(self, base_url="https://quality-studio.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.token = None
        self.admin_token = None
        self.produtor_token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None, files=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if headers:
            test_headers.update(headers)
        
        if self.token and 'Authorization' not in test_headers:
            test_headers['Authorization'] = f'Bearer {self.token}'

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers)
            elif method == 'POST':
                if files:
                    # Remove Content-Type for multipart/form-data
                    test_headers.pop('Content-Type', None)
                    response = requests.post(url, data=data, files=files, headers=test_headers)
                else:
                    response = requests.post(url, json=data, headers=test_headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    return success, response.json() if response.content else {}
                except:
                    return success, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:200]}...")
                self.failed_tests.append({
                    "test": name,
                    "expected": expected_status,
                    "actual": response.status_code,
                    "response": response.text[:200]
                })
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            self.failed_tests.append({
                "test": name,
                "error": str(e)
            })
            return False, {}

    def test_auth_endpoints(self):
        """Test authentication endpoints"""
        print("\n" + "="*50)
        print("TESTING AUTHENTICATION ENDPOINTS")
        print("="*50)
        
        # Test user registration
        test_user_data = {
            "email": f"test_user_{datetime.now().strftime('%H%M%S')}@test.com",
            "password": "TestPass123!",
            "name": "Test User",
            "role": "cliente"
        }
        
        success, response = self.run_test(
            "User Registration",
            "POST",
            "auth/register",
            200,
            data=test_user_data
        )
        
        if success and 'token' in response:
            self.token = response['token']
            print(f"   Token received: {self.token[:20]}...")
        
        # Test login with existing admin user
        admin_login = {
            "email": "admin@quality.com",
            "password": "admin123"
        }
        
        success, response = self.run_test(
            "Admin Login",
            "POST",
            "auth/login",
            200,
            data=admin_login
        )
        
        if success and 'token' in response:
            self.admin_token = response['token']
            print(f"   Admin token received: {self.admin_token[:20]}...")
        
        # Test login with existing produtor user
        produtor_login = {
            "email": "produtor@quality.com",
            "password": "prod123"
        }
        
        success, response = self.run_test(
            "Produtor Login",
            "POST",
            "auth/login",
            200,
            data=produtor_login
        )
        
        if success and 'token' in response:
            self.produtor_token = response['token']
            print(f"   Produtor token received: {self.produtor_token[:20]}...")
        
        # Test get current user
        if self.token:
            self.run_test(
                "Get Current User",
                "GET",
                "auth/me",
                200
            )
        
        # Test invalid login
        self.run_test(
            "Invalid Login",
            "POST",
            "auth/login",
            401,
            data={"email": "invalid@test.com", "password": "wrong"}
        )

    def test_beats_endpoints(self):
        """Test beats endpoints"""
        print("\n" + "="*50)
        print("TESTING BEATS ENDPOINTS")
        print("="*50)
        
        # Test get beats (should work without auth)
        self.run_test(
            "Get All Beats",
            "GET",
            "beats",
            200
        )
        
        # Test get beats with genre filter
        self.run_test(
            "Get Beats by Genre",
            "GET",
            "beats?genero=Trap",
            200
        )
        
        # Test get non-existent beat
        self.run_test(
            "Get Non-existent Beat",
            "GET",
            "beats/non-existent-id",
            404
        )

    def test_contact_endpoint(self):
        """Test contact endpoint"""
        print("\n" + "="*50)
        print("TESTING CONTACT ENDPOINT")
        print("="*50)
        
        contact_data = {
            "nome": "Test Contact",
            "email": "test@contact.com",
            "mensagem": "This is a test message"
        }
        
        self.run_test(
            "Send Contact Message",
            "POST",
            "contato",
            200,
            data=contact_data
        )

    def test_admin_endpoints(self):
        """Test admin endpoints"""
        print("\n" + "="*50)
        print("TESTING ADMIN ENDPOINTS")
        print("="*50)
        
        if not self.admin_token:
            print("❌ No admin token available, skipping admin tests")
            return
        
        # Temporarily set admin token
        original_token = self.token
        self.token = self.admin_token
        
        # Test get users
        self.run_test(
            "Get All Users (Admin)",
            "GET",
            "admin/users",
            200
        )
        
        # Test get report
        self.run_test(
            "Get Admin Report",
            "GET",
            "admin/relatorio",
            200
        )
        
        # Restore original token
        self.token = original_token

    def test_protected_endpoints_without_auth(self):
        """Test that protected endpoints require authentication"""
        print("\n" + "="*50)
        print("TESTING PROTECTED ENDPOINTS WITHOUT AUTH")
        print("="*50)
        
        # Temporarily remove token
        original_token = self.token
        self.token = None
        
        # Test protected endpoints should return 401
        self.run_test(
            "Get User Profile (No Auth)",
            "GET",
            "auth/me",
            401
        )
        
        self.run_test(
            "Get User Purchases (No Auth)",
            "GET",
            "compras",
            401
        )
        
        # Restore token
        self.token = original_token

    def print_summary(self):
        """Print test summary"""
        print("\n" + "="*60)
        print("TEST SUMMARY")
        print("="*60)
        print(f"Total tests run: {self.tests_run}")
        print(f"Tests passed: {self.tests_passed}")
        print(f"Tests failed: {self.tests_run - self.tests_passed}")
        print(f"Success rate: {(self.tests_passed/self.tests_run)*100:.1f}%")
        
        if self.failed_tests:
            print("\n❌ FAILED TESTS:")
            for i, test in enumerate(self.failed_tests, 1):
                print(f"{i}. {test['test']}")
                if 'expected' in test:
                    print(f"   Expected: {test['expected']}, Got: {test['actual']}")
                    print(f"   Response: {test['response']}")
                if 'error' in test:
                    print(f"   Error: {test['error']}")
        
        return self.tests_passed == self.tests_run

def main():
    print("🚀 Starting Quality Studio API Tests")
    print("="*60)
    
    tester = QualityStudioAPITester()
    
    # Run all test suites
    tester.test_auth_endpoints()
    tester.test_beats_endpoints()
    tester.test_contact_endpoint()
    tester.test_protected_endpoints_without_auth()
    tester.test_admin_endpoints()
    
    # Print summary
    success = tester.print_summary()
    
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())