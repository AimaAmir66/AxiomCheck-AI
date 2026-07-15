import requests
import json
import time

API_URL = "http://127.0.0.1:8000"

def print_result(name, passed, details=""):
    status = "[PASS]" if passed else "[FAIL]"
    print(f"{status} {name}")
    if details:
        print(f"       -> {details}")

def run_tests():
    print("--- STARTING INTEGRATION TESTS ---\n")
    
    # 1. Fetch Assignments
    try:
        r = requests.get(f"{API_URL}/api/assignments")
        assignments = r.json()
        print_result("Assignment picker loads real assignments", r.status_code == 200 and len(assignments) > 0, f"Loaded {len(assignments)} assignments")
        
        # Verify Midterm Reflection exists
        midterm = next((a for a in assignments if a["assignment_id"] == "midterm-reflection"), None)
        print_result("Text assignment created successfully", midterm is not None)
    except Exception as e:
        print_result("Assignment picker loads real assignments", False, str(e))
        return

    # 2. Invalid assignment ID
    try:
        r = requests.post(f"{API_URL}/api/grade", json={
            "assignment_id": "invalid-id-xyz",
            "submission_content": "Some content"
        })
        print_result("Invalid assignment_id -> clean error", r.status_code == 404, f"Status code: {r.status_code}, Error: {r.json().get('detail')}")
    except Exception as e:
        print_result("Invalid assignment_id -> clean error", False, str(e))

    # 3. Empty submission
    try:
        r = requests.post(f"{API_URL}/api/grade", json={
            "assignment_id": "midterm-reflection",
            "submission_content": "   "
        })
        print_result("Empty submission_content -> clean error", r.status_code == 400, f"Status code: {r.status_code}, Error: {r.json().get('detail')}")
    except Exception as e:
        print_result("Empty submission_content -> clean error", False, str(e))

    # 4. Valid Submission - Text
    try:
        print("\nSending text submission to Gemma (this may take 20-70 seconds)...")
        start_time = time.time()
        r = requests.post(f"{API_URL}/api/grade", json={
            "assignment_id": "midterm-reflection",
            "submission_content": "In my midterm reflection, I learned that critical thinking is essential. I also made sure my tone is clear and objective."
        }, timeout=120)
        elapsed = time.time() - start_time
        
        if r.status_code == 200:
            data = r.json()
            breakdown = data.get("breakdown", [])
            calc_total = sum([item.get("earned", 0) for item in breakdown])
            
            print_result("Submission reaches Backend A and returns real grade", True, f"Took {elapsed:.1f}s")
            print_result("total_score == sum of breakdown[].earned", data.get("total_score") == calc_total, f"Total: {data.get('total_score')}, Sum: {calc_total}")
            print_result("Result contains thinking_log", len(data.get("thinking_log", "")) > 0)
        else:
            print_result("Submission reaches Backend A and returns real grade", False, f"Status {r.status_code}: {r.text}")
    except Exception as e:
        print_result("Submission reaches Backend A and returns real grade", False, str(e))

if __name__ == "__main__":
    run_tests()
