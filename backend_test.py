import requests
import sys
import json
from datetime import datetime

class LearnSphereAPITester:
    def __init__(self, base_url="https://eduportal-185.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.topic_id = None
        self.blog_id = None
        self.event_id = None

    def run_test(self, name, method, endpoint, expected_status, data=None, params=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=30)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    return success, response.json()
                except:
                    return success, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_detail = response.json()
                    print(f"   Error: {error_detail}")
                except:
                    print(f"   Response: {response.text[:200]}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        success, response = self.run_test(
            "Root API Endpoint",
            "GET",
            "",
            200
        )
        return success

    def test_topic_search(self):
        """Test topic search functionality"""
        success, response = self.run_test(
            "Topic Search",
            "POST",
            "topics/search",
            200,
            data={"query": "Python Programming"}
        )
        if success and 'id' in response:
            self.topic_id = response['id']
            print(f"   Topic ID: {self.topic_id}")
            return True
        return False

    def test_get_topic(self):
        """Test getting topic by ID"""
        if not self.topic_id:
            print("❌ Skipping - No topic ID available")
            return False
        
        success, response = self.run_test(
            "Get Topic by ID",
            "GET",
            f"topics/{self.topic_id}",
            200
        )
        return success

    def test_mark_topic_complete(self):
        """Test marking topic as completed"""
        if not self.topic_id:
            print("❌ Skipping - No topic ID available")
            return False
        
        success, response = self.run_test(
            "Mark Topic Complete",
            "POST",
            f"topics/{self.topic_id}/complete",
            200
        )
        return success

    def test_generate_quiz(self):
        """Test quiz generation"""
        if not self.topic_id:
            print("❌ Skipping - No topic ID available")
            return False
        
        success, response = self.run_test(
            "Generate Quiz",
            "GET",
            f"topics/{self.topic_id}/quiz",
            200
        )
        return success

    def test_submit_quiz(self):
        """Test quiz submission"""
        if not self.topic_id:
            print("❌ Skipping - No topic ID available")
            return False
        
        # Submit with dummy answers (all option 0)
        success, response = self.run_test(
            "Submit Quiz",
            "POST",
            "quiz/submit",
            200,
            data={
                "topic_id": self.topic_id,
                "answers": [0, 0, 0, 0, 0]  # Assuming 5 questions
            }
        )
        return success

    def test_create_blog(self):
        """Test blog creation"""
        success, response = self.run_test(
            "Create Blog",
            "POST",
            "blogs",
            200,
            data={
                "title": "Test Blog Post",
                "content": "This is a test blog post about Python programming.",
                "author_name": "Test Author",
                "tags": ["Python", "Programming", "Tutorial"]
            }
        )
        if success and 'id' in response:
            self.blog_id = response['id']
            print(f"   Blog ID: {self.blog_id}")
            return True
        return False

    def test_get_blogs(self):
        """Test getting all blogs"""
        success, response = self.run_test(
            "Get All Blogs",
            "GET",
            "blogs",
            200
        )
        return success

    def test_like_blog(self):
        """Test liking a blog"""
        if not self.blog_id:
            print("❌ Skipping - No blog ID available")
            return False
        
        success, response = self.run_test(
            "Like Blog",
            "POST",
            f"blogs/{self.blog_id}/like",
            200
        )
        return success

    def test_add_comment(self):
        """Test adding comment to blog"""
        if not self.blog_id:
            print("❌ Skipping - No blog ID available")
            return False
        
        success, response = self.run_test(
            "Add Comment to Blog",
            "POST",
            f"blogs/{self.blog_id}/comment",
            200,
            data={
                "author_name": "Test Commenter",
                "content": "Great blog post!"
            }
        )
        return success

    def test_create_event(self):
        """Test event creation"""
        success, response = self.run_test(
            "Create Event",
            "POST",
            "events",
            200,
            data={
                "title": "Test Tech Meetup",
                "date": "2025-02-15",
                "city": "San Francisco",
                "venue": "Tech Hub",
                "description": "A test tech meetup for developers",
                "registration_link": "https://example.com/register"
            }
        )
        if success and 'id' in response:
            self.event_id = response['id']
            print(f"   Event ID: {self.event_id}")
            return True
        return False

    def test_get_events(self):
        """Test getting all events"""
        success, response = self.run_test(
            "Get All Events",
            "GET",
            "events",
            200
        )
        return success

    def test_filter_events_by_city(self):
        """Test filtering events by city"""
        success, response = self.run_test(
            "Filter Events by City",
            "GET",
            "events",
            200,
            params={"city": "San Francisco"}
        )
        return success

def main():
    print("🚀 Starting LearnSphere API Tests")
    print("=" * 50)
    
    tester = LearnSphereAPITester()
    
    # Test sequence
    tests = [
        tester.test_root_endpoint,
        tester.test_topic_search,
        tester.test_get_topic,
        tester.test_mark_topic_complete,
        tester.test_generate_quiz,
        tester.test_submit_quiz,
        tester.test_create_blog,
        tester.test_get_blogs,
        tester.test_like_blog,
        tester.test_add_comment,
        tester.test_create_event,
        tester.test_get_events,
        tester.test_filter_events_by_city
    ]
    
    # Run all tests
    for test in tests:
        try:
            test()
        except Exception as e:
            print(f"❌ Test failed with exception: {str(e)}")
    
    # Print final results
    print("\n" + "=" * 50)
    print(f"📊 Final Results: {tester.tests_passed}/{tester.tests_run} tests passed")
    success_rate = (tester.tests_passed / tester.tests_run * 100) if tester.tests_run > 0 else 0
    print(f"📈 Success Rate: {success_rate:.1f}%")
    
    if success_rate >= 80:
        print("🎉 Backend API tests mostly successful!")
        return 0
    elif success_rate >= 50:
        print("⚠️  Backend API has some issues but partially working")
        return 1
    else:
        print("🚨 Backend API has major issues")
        return 2

if __name__ == "__main__":
    sys.exit(main())