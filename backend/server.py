from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, BeforeValidator
from typing import List, Optional, Annotated
import uuid
from datetime import datetime, timezone


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI(title="Srinivasan Fab Tech Payroll API")
api_router = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# ============= MODELS =============

def now_iso():
    return datetime.now(timezone.utc).isoformat()


class Employee(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    employee_id: str
    name: str
    designation: str
    department: str
    mobile: str = ""
    joining_date: str = ""
    per_day_salary: float = 0
    ot_rate_per_hour: float = 0
    food_rate_per_day: float = 0
    bank_account: str = ""
    pan: str = ""
    aadhaar: str = ""
    active: bool = True
    created_at: str = Field(default_factory=now_iso)


class EmployeeCreate(BaseModel):
    employee_id: str
    name: str
    designation: str
    department: str
    mobile: str = ""
    joining_date: str = ""
    per_day_salary: float = 0
    ot_rate_per_hour: float = 0
    food_rate_per_day: float = 0
    bank_account: str = ""
    pan: str = ""
    aadhaar: str = ""
    active: bool = True


class SalarySlip(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    employee_id: str
    employee_name: str
    designation: str
    department: str
    month: str  # "2026-01"
    month_label: str  # "January 2026"
    working_days: float = 0
    per_day_salary: float = 0
    ot_hours: float = 0
    ot_rate_per_hour: float = 0
    food_rate_per_day: float = 0
    bonus: float = 0
    other_allowance: float = 0
    advance: float = 0
    pf: float = 0
    esi: float = 0
    basic_salary: float = 0
    ot_amount: float = 0
    food_deduction: float = 0
    gross_earnings: float = 0
    total_deductions: float = 0
    net_salary: float = 0
    net_salary_words: str = ""
    notes: str = ""
    created_at: str = Field(default_factory=now_iso)


class SalarySlipCreate(BaseModel):
    employee_id: str
    month: str
    month_label: str
    working_days: float = 0
    ot_hours: float = 0
    bonus: float = 0
    other_allowance: float = 0
    advance: float = 0
    pf: float = 0
    esi: float = 0
    notes: str = ""
    # Optional overrides
    per_day_salary: Optional[float] = None
    ot_rate_per_hour: Optional[float] = None
    food_rate_per_day: Optional[float] = None


class Company(BaseModel):
    id: str = Field(default_factory=lambda: "company")
    name: str = "Srinivasan Fab Tech"
    address: str = "No:84/1B, Anekal to Hosur Road, Komaranapalli Village, Denkanikottai Taluk, Krishnagiri District – 635114, Tamil Nadu"
    gstin: str = "33BKMPC3627E1ZJ"
    phone: str = "+91 9035792657"
    email: str = "srinivasanfabtech@gmail.com"
    website: str = "www.srinivasanfabtech.com"
    logo_url: str = "https://static.prod-images.emergentagent.com/jobs/43f81d00-4ef1-45a0-ade2-b3e15d4f746e/images/c8bc9d354e4b30c56f38d9321704ca6286ff55a6bc1af3ea5bf06a49eac41959.png"
    tagline: str = "Precision Fabrication & Manufacturing"
    bank_name: str = ""
    bank_account: str = ""
    bank_ifsc: str = ""
    authorised_signatory: str = "Authorised Signatory"


# ============= INDIAN NUMBER TO WORDS =============

def number_to_indian_words(num: float) -> str:
    num = int(round(num))
    if num == 0:
        return "Rupees Zero Only"
    ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
            "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen",
            "Seventeen", "Eighteen", "Nineteen"]
    tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"]

    def two_digits(n):
        if n < 20:
            return ones[n]
        return tens[n // 10] + (" " + ones[n % 10] if n % 10 else "")

    def three_digits(n):
        result = ""
        if n >= 100:
            result += ones[n // 100] + " Hundred"
            n = n % 100
            if n:
                result += " "
        if n:
            result += two_digits(n)
        return result

    parts = []
    crore = num // 10000000
    num = num % 10000000
    lakh = num // 100000
    num = num % 100000
    thousand = num // 1000
    num = num % 1000
    hundred = num

    if crore:
        parts.append(three_digits(crore) + " Crore")
    if lakh:
        parts.append(two_digits(lakh) + " Lakh")
    if thousand:
        parts.append(two_digits(thousand) + " Thousand")
    if hundred:
        parts.append(three_digits(hundred))

    return "Rupees " + " ".join(parts) + " Only"


# ============= ROUTES =============

@api_router.get("/")
async def root():
    return {"message": "Srinivasan Fab Tech Payroll API", "status": "ok"}


# ---- Company ----
@api_router.get("/company")
async def get_company():
    doc = await db.company.find_one({"id": "company"}, {"_id": 0})
    if not doc:
        c = Company()
        await db.company.insert_one(c.model_dump())
        return c.model_dump()
    return doc


@api_router.put("/company")
async def update_company(data: Company):
    data.id = "company"
    await db.company.update_one({"id": "company"}, {"$set": data.model_dump()}, upsert=True)
    return data.model_dump()


# ---- Employees ----
@api_router.post("/employees", response_model=Employee)
async def create_employee(data: EmployeeCreate):
    existing = await db.employees.find_one({"employee_id": data.employee_id})
    if existing:
        raise HTTPException(status_code=400, detail="Employee ID already exists")
    emp = Employee(**data.model_dump())
    await db.employees.insert_one(emp.model_dump())
    return emp


@api_router.get("/employees", response_model=List[Employee])
async def list_employees():
    docs = await db.employees.find({}, {"_id": 0}).sort("created_at", -1).to_list(2000)
    return docs


@api_router.get("/employees/{emp_id}", response_model=Employee)
async def get_employee(emp_id: str):
    doc = await db.employees.find_one({"id": emp_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Employee not found")
    return doc


@api_router.put("/employees/{emp_id}", response_model=Employee)
async def update_employee(emp_id: str, data: EmployeeCreate):
    existing = await db.employees.find_one({"id": emp_id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Employee not found")
    updated = {**existing, **data.model_dump()}
    await db.employees.update_one({"id": emp_id}, {"$set": updated})
    return updated


@api_router.delete("/employees/{emp_id}")
async def delete_employee(emp_id: str):
    res = await db.employees.delete_one({"id": emp_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Employee not found")
    return {"ok": True}


# ---- Salary Slips ----
@api_router.post("/salary-slips", response_model=SalarySlip)
async def create_slip(data: SalarySlipCreate):
    emp = await db.employees.find_one({"id": data.employee_id}, {"_id": 0})
    if not emp:
        raise HTTPException(status_code=404, detail="Employee not found")

    per_day = data.per_day_salary if data.per_day_salary is not None else emp.get("per_day_salary", 0)
    ot_rate = data.ot_rate_per_hour if data.ot_rate_per_hour is not None else emp.get("ot_rate_per_hour", 0)
    food_rate = data.food_rate_per_day if data.food_rate_per_day is not None else emp.get("food_rate_per_day", 0)

    basic = data.working_days * per_day
    ot_amt = data.ot_hours * ot_rate
    food_ded = food_rate * data.working_days
    gross = basic + ot_amt + data.bonus + data.other_allowance
    total_ded = data.advance + food_ded + data.pf + data.esi
    net = gross - total_ded

    slip = SalarySlip(
        employee_id=emp["id"],
        employee_name=emp["name"],
        designation=emp.get("designation", ""),
        department=emp.get("department", ""),
        month=data.month,
        month_label=data.month_label,
        working_days=data.working_days,
        per_day_salary=per_day,
        ot_hours=data.ot_hours,
        ot_rate_per_hour=ot_rate,
        food_rate_per_day=food_rate,
        bonus=data.bonus,
        other_allowance=data.other_allowance,
        advance=data.advance,
        pf=data.pf,
        esi=data.esi,
        basic_salary=round(basic, 2),
        ot_amount=round(ot_amt, 2),
        food_deduction=round(food_ded, 2),
        gross_earnings=round(gross, 2),
        total_deductions=round(total_ded, 2),
        net_salary=round(net, 2),
        net_salary_words=number_to_indian_words(net),
        notes=data.notes,
    )
    await db.salary_slips.insert_one(slip.model_dump())
    return slip


@api_router.get("/salary-slips", response_model=List[SalarySlip])
async def list_slips(employee_id: Optional[str] = None, month: Optional[str] = None):
    q = {}
    if employee_id:
        q["employee_id"] = employee_id
    if month:
        q["month"] = month
    docs = await db.salary_slips.find(q, {"_id": 0}).sort("created_at", -1).to_list(5000)
    return docs


@api_router.get("/salary-slips/{slip_id}", response_model=SalarySlip)
async def get_slip(slip_id: str):
    doc = await db.salary_slips.find_one({"id": slip_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Slip not found")
    return doc


@api_router.delete("/salary-slips/{slip_id}")
async def delete_slip(slip_id: str):
    res = await db.salary_slips.delete_one({"id": slip_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Slip not found")
    return {"ok": True}


# ---- Dashboard Stats ----
@api_router.get("/dashboard/stats")
async def dashboard_stats(month: Optional[str] = None):
    total_employees = await db.employees.count_documents({})
    active_employees = await db.employees.count_documents({"active": True})

    q = {}
    if month:
        q["month"] = month
    slips = await db.salary_slips.find(q, {"_id": 0}).to_list(5000)

    monthly_salary_expense = sum(s.get("net_salary", 0) for s in slips)
    total_ot = sum(s.get("ot_amount", 0) for s in slips)
    total_advance = sum(s.get("advance", 0) for s in slips)
    total_food = sum(s.get("food_deduction", 0) for s in slips)
    total_gross = sum(s.get("gross_earnings", 0) for s in slips)
    total_pf = sum(s.get("pf", 0) for s in slips)
    total_esi = sum(s.get("esi", 0) for s in slips)
    slips_count = len(slips)

    # Last 6 months trend
    pipeline = [
        {"$group": {"_id": "$month", "label": {"$first": "$month_label"}, "total": {"$sum": "$net_salary"}, "count": {"$sum": 1}}},
        {"$sort": {"_id": -1}},
        {"$limit": 6},
    ]
    trend = await db.salary_slips.aggregate(pipeline).to_list(6)
    trend = list(reversed(trend))
    for t in trend:
        t["month"] = t.pop("_id")

    return {
        "total_employees": total_employees,
        "active_employees": active_employees,
        "monthly_salary_expense": round(monthly_salary_expense, 2),
        "total_ot_amount": round(total_ot, 2),
        "total_advance": round(total_advance, 2),
        "total_food_deduction": round(total_food, 2),
        "total_gross": round(total_gross, 2),
        "total_pf": round(total_pf, 2),
        "total_esi": round(total_esi, 2),
        "slips_count": slips_count,
        "trend": trend,
    }


# ---- Utility: number to words endpoint ----
@api_router.get("/utils/number-to-words")
async def n2w(value: float):
    return {"words": number_to_indian_words(value)}


@app.on_event("startup")
async def startup():
    existing = await db.company.find_one({"id": "company"})
    if not existing:
        await db.company.insert_one(Company().model_dump())
        logger.info("Seeded default company")


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
