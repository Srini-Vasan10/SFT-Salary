"""Backend tests for Srinivasan Fab Tech Payroll API."""
import os
import pytest
import requests

BASE = os.environ.get("REACT_APP_BACKEND_URL", "https://payroll-hub-218.preview.emergentagent.com").rstrip("/")
API = f"{BASE}/api"


@pytest.fixture(scope="session")
def s():
    return requests.Session()


# ----- Health / Company -----
def test_root(s):
    r = s.get(f"{API}/")
    assert r.status_code == 200
    assert r.json().get("status") == "ok"


def test_get_company_seeded(s):
    r = s.get(f"{API}/company")
    assert r.status_code == 200
    data = r.json()
    assert data["name"] == "Srinivasan Fab Tech"
    assert data["gstin"] == "33BKMPC3627E1ZJ"
    assert data["phone"] == "+91 9035792657"


def test_put_company_persists(s):
    cur = s.get(f"{API}/company").json()
    cur["tagline"] = "TEST_TAGLINE_123"
    r = s.put(f"{API}/company", json=cur)
    assert r.status_code == 200
    assert r.json()["tagline"] == "TEST_TAGLINE_123"
    again = s.get(f"{API}/company").json()
    assert again["tagline"] == "TEST_TAGLINE_123"
    # restore
    cur["tagline"] = "Precision Fabrication & Manufacturing"
    s.put(f"{API}/company", json=cur)


# ----- Employees CRUD -----
@pytest.fixture(scope="module")
def emp_id(s):
    payload = {
        "employee_id": "TEST_E001",
        "name": "Srinivasan V",
        "designation": "manager",
        "department": "ops",
        "per_day_salary": 1000,
        "ot_rate_per_hour": 166,
        "food_rate_per_day": 40,
    }
    r = s.post(f"{API}/employees", json=payload)
    assert r.status_code == 200, r.text
    eid = r.json()["id"]
    yield eid
    s.delete(f"{API}/employees/{eid}")


def test_duplicate_employee_id_400(s, emp_id):
    payload = {"employee_id": "TEST_E001", "name": "Dup", "designation": "x", "department": "y"}
    r = s.post(f"{API}/employees", json=payload)
    assert r.status_code == 400


def test_list_employees(s, emp_id):
    r = s.get(f"{API}/employees")
    assert r.status_code == 200
    ids = [e["id"] for e in r.json()]
    assert emp_id in ids


def test_update_employee(s, emp_id):
    r = s.put(f"{API}/employees/{emp_id}", json={
        "employee_id": "TEST_E001", "name": "Srinivasan V Updated",
        "designation": "manager", "department": "ops",
        "per_day_salary": 1000, "ot_rate_per_hour": 166, "food_rate_per_day": 40,
    })
    assert r.status_code == 200
    assert r.json()["name"] == "Srinivasan V Updated"
    g = s.get(f"{API}/employees/{emp_id}")
    assert g.json()["name"] == "Srinivasan V Updated"


# ----- Salary slip canonical example -----
def test_canonical_salary_slip(s, emp_id):
    payload = {
        "employee_id": emp_id,
        "month": "2026-01",
        "month_label": "January 2026",
        "working_days": 30,
        "ot_hours": 12,
        "advance": 2000,
        "bonus": 0, "other_allowance": 0, "pf": 0, "esi": 0,
    }
    r = s.post(f"{API}/salary-slips", json=payload)
    assert r.status_code == 200, r.text
    slip = r.json()
    assert slip["net_salary"] == 28792.0
    assert slip["net_salary_words"] == "Rupees Twenty Eight Thousand Seven Hundred Ninety Two Only"
    assert slip["basic_salary"] == 30000.0
    assert slip["ot_amount"] == 1992.0
    assert slip["food_deduction"] == 1200.0
    # filters
    lst = s.get(f"{API}/salary-slips", params={"employee_id": emp_id, "month": "2026-01"})
    assert lst.status_code == 200
    assert any(x["id"] == slip["id"] for x in lst.json())
    # cleanup
    d = s.delete(f"{API}/salary-slips/{slip['id']}")
    assert d.status_code == 200


# ----- Dashboard stats -----
def test_dashboard_stats(s):
    r = s.get(f"{API}/dashboard/stats")
    assert r.status_code == 200
    d = r.json()
    for k in ["total_employees", "monthly_salary_expense", "total_ot_amount",
              "total_advance", "total_food_deduction", "trend"]:
        assert k in d


# ----- Number to words util -----
@pytest.mark.parametrize("val,expected", [
    (28792, "Rupees Twenty Eight Thousand Seven Hundred Ninety Two Only"),
    (0, "Rupees Zero Only"),
    (100000, "Rupees One Lakh Only"),
    (10000000, "Rupees One Crore Only"),
])
def test_number_to_words(s, val, expected):
    r = s.get(f"{API}/utils/number-to-words", params={"value": val})
    assert r.status_code == 200
    assert r.json()["words"] == expected
