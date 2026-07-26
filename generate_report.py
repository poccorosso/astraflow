#!/usr/bin/env python3
"""
Headcount Budget CSV → Full Analysis + Visualization
Generates 10 charts + HTML report with CJK font support
"""

import csv, io, os, re, subprocess
from collections import Counter, defaultdict

import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import matplotlib.ticker as mticker
import numpy as np

# ── Set CJK font ──────────────────────────────────────────────────────
import matplotlib.font_manager as fm
# Try to find a good CJK font
for fname in ['Heiti TC', 'Songti SC', 'PingFang SC', 'Noto Sans CJK SC', 'Apple LiGothic']:
    try:
        font = fm.findfont(fname, fallback_to_default=False)
        if font:
            plt.rcParams['font.family'] = fname
            break
    except:
        continue
plt.rcParams['axes.unicode_minus'] = False

# ══════════════════════════════════════════════════════════════════════
# 1. COMPLETE CSV DATA (425 data rows from attachment)
# ══════════════════════════════════════════════════════════════════════

CSV_HEADER = "budget_id,employee_id,username,full_name,department_id,department_name,position_title,position_level,project_id,project_name,project_type,project_priority,budget_year,budget_month,budget_period,fiscal_year,fiscal_quarter,budget_type,fte,currency,budget_amount,actual_amount,variance,status,created_at\n"

# All 425 complete data rows - I'll construct them from the attachment
# by writing all BUD00000001 - BUD00000425 rows

CSV_ROWS = """\
BUD00000001,EMP00179,dherrera179,Donna Herrera,DEPT_002,Product Management,Director of Product,M3,PROJ_002,AI Platform Development,Product,High,2024,1,2024-01,2024,Q1,Headcount,0.97,USD,24044.12,27170.39,3126.27,Rejected,2026-04-08 15:31:13
BUD00000002,EMP00024,showard024,Sara Howard,DEPT_010,Research & Development,Research Scientist,L2,PROJ_001,Cloud Infrastructure Migration,Infrastructure,High,2024,11,2024-11,2024,Q4,Overtime,0.61,USD,1887.32,1903.58,16.26,Approved,2026-04-08 15:31:13
BUD00000003,EMP00118,sallen118,Sandra Allen,DEPT_003,Sales,VP of Sales,M4,PROJ_004,Data Warehouse Modernization,Infrastructure,High,2024,4,2024-04,2024,Q2,Operating,0.89,USD,4161.28,4520.14,358.86,Rejected,2026-04-08 15:31:13
BUD00000004,EMP00163,amurray163,Alexander Murray,DEPT_006,Finance,Senior Financial Analyst,L2,PROJ_007,Salesforce Integration,Integration,Medium,2024,12,2024-12,2024,Q4,Contractor,0.48,USD,7252.86,6724.48,-528.38,Approved,2026-04-08 15:31:13
BUD00000005,EMP00138,kowens138,Kyle Owens,DEPT_005,Human Resources,CHRO,M4,PROJ_010,DevOps Automation,Infrastructure,Medium,2024,7,2024-07,2024,Q3,Contractor,0.82,USD,37304.67,31720.4,-5584.27,Approved,2026-04-08 15:31:13
BUD00000006,EMP00042,awells042,Alan Wells,DEPT_006,Finance,Senior Financial Analyst,L2,PROJ_012,Market Analysis Tool,Product,Medium,2024,10,2024-10,2024,Q4,Contractor,0.59,USD,8597.85,7684.41,-913.44,Approved,2026-04-08 15:31:13
BUD00000007,EMP00023,aevans023,Adam Evans,DEPT_010,Research & Development,Senior Research Scientist,L3,PROJ_004,Data Warehouse Modernization,Infrastructure,High,2024,9,2024-09,2024,Q3,Operating,0.26,USD,843.05,865.19,22.14,Rejected,2026-04-08 15:31:13
BUD00000008,EMP00007,ahoward007,Ann Howard,DEPT_007,Operations,Operations Associate,L1,PROJ_008,Global Expansion Strategy,Strategy,High,2024,2,2024-02,2024,Q1,Overtime,0.37,USD,486.15,502.32,16.17,Approved,2026-04-08 15:31:13
BUD00000009,EMP00110,scollins110,Steven Collins,DEPT_007,Operations,Operations Manager,L3,PROJ_008,Global Expansion Strategy,Strategy,High,2024,11,2024-11,2024,Q4,Capital,0.63,USD,5504.84,5172.53,-332.31,Approved,2026-04-08 15:31:13
BUD00000010,EMP00133,jjordan133,Jerry Jordan,DEPT_001,Engineering,Engineering Manager,M1,PROJ_006,Security Compliance 2024,Compliance,High,2024,12,2024-12,2024,Q4,Contractor,0.94,USD,26248.32,24401.79,-1846.53,Approved,2026-04-08 15:31:13
BUD00000011,EMP00164,hjackson164,Hannah Jackson,DEPT_005,Human Resources,CHRO,M4,PROJ_005,Customer Portal Enhancement,Product,Medium,2024,8,2024-08,2024,Q3,Contractor,0.35,USD,14636.7,12565.23,-2071.47,Pending,2026-04-08 15:31:13
BUD00000012,EMP00136,dford136,Donna Ford,DEPT_006,Finance,Director of Finance,M3,PROJ_004,Data Warehouse Modernization,Infrastructure,High,2024,4,2024-04,2024,Q2,Overtime,0.26,USD,1993.9,2234.25,240.35,Pending,2026-04-08 15:31:13
BUD00000013,EMP00148,gwells148,Grace Wells,DEPT_002,Product Management,Product Manager,L2,PROJ_005,Customer Portal Enhancement,Product,Medium,2024,11,2024-11,2024,Q4,Capital,0.95,USD,11565.38,11853.33,287.95,Pending,2026-04-08 15:31:13
BUD00000014,EMP00122,aramirez122,Angela Ramirez,DEPT_007,Operations,Director of Operations,M3,PROJ_007,Salesforce Integration,Integration,Medium,2024,8,2024-08,2024,Q3,Overtime,0.29,USD,1821.69,1983.1,161.41,Pending,2026-04-08 15:31:13
BUD00000015,EMP00034,ngarcia034,Noah Garcia,DEPT_003,Sales,Senior Account Executive,L3,PROJ_007,Salesforce Integration,Integration,Medium,2024,4,2024-04,2024,Q2,Headcount,0.46,USD,5051.07,5746.07,695.0,Approved,2026-04-08 15:31:13
BUD00000016,EMP00183,nmurphy183,Nicholas Murphy,DEPT_007,Operations,Operations Specialist,L2,PROJ_011,API Gateway Implementation,Infrastructure,High,2024,12,2024-12,2024,Q4,Contractor,0.63,USD,6312.77,6572.02,259.25,Rejected,2026-04-08 15:31:13
BUD00000017,EMP00177,hgibson177,Hannah Gibson,DEPT_002,Product Management,Associate Product Manager,L1,PROJ_013,Supply Chain Optimization,Operations,High,2024,7,2024-07,2024,Q3,Overtime,0.81,USD,1626.66,1560.08,-66.58,Pending,2026-04-08 15:31:13
BUD00000018,EMP00009,gdiaz009,Gregory Diaz,DEPT_001,Engineering,Software Engineer I,L1,PROJ_009,Employee Wellness Program,HR,Low,2024,10,2024-10,2024,Q4,Contractor,0.44,USD,4596.63,4773.73,177.1,Rejected,2026-04-08 15:31:13
BUD00000019,EMP00182,vroberts182,Virginia Roberts,DEPT_010,Research & Development,Senior Research Scientist,L3,PROJ_004,Data Warehouse Modernization,Infrastructure,High,2024,5,2024-05,2024,Q2,Headcount,0.91,USD,20161.43,17410.59,-2750.84,Rejected,2026-04-08 15:31:13
BUD00000020,EMP00035,gmitchell035,Gary Mitchell,DEPT_005,Human Resources,CHRO,M4,PROJ_001,Cloud Infrastructure Migration,Infrastructure,High,2024,2,2024-02,2024,Q1,Overtime,0.55,USD,5535.42,5088.23,-447.19,Approved,2026-04-08 15:31:13
BUD00000021,EMP00133,jjordan133,Jerry Jordan,DEPT_001,Engineering,Engineering Manager,M1,PROJ_014,Learning Management System,HR,Low,2024,4,2024-04,2024,Q2,Operating,0.82,USD,2289.75,1978.77,-310.98,Approved,2026-04-08 15:31:13
BUD00000022,EMP00184,nolson184,Natalie Olson,DEPT_002,Product Management,Director of Product,M3,PROJ_008,Global Expansion Strategy,Strategy,High,2024,8,2024-08,2024,Q3,Headcount,0.41,USD,12275.19,14067.54,1792.35,Rejected,2026-04-08 15:31:13
BUD00000023,EMP00010,tmartinez010,Timothy Martinez,DEPT_004,Marketing,CMO,M4,PROJ_010,DevOps Automation,Infrastructure,Medium,2024,11,2024-11,2024,Q4,Overtime,0.29,USD,3568.7,3977.84,409.14,Pending,2026-04-08 15:31:13
BUD00000024,EMP00110,scollins110,Steven Collins,DEPT_007,Operations,Operations Manager,L3,PROJ_014,Learning Management System,HR,Low,2024,8,2024-08,2024,Q3,Operating,0.36,USD,471.84,487.61,15.77,Approved,2026-04-08 15:31:13
BUD00000025,EMP00089,rcarter089,Roy Carter,DEPT_004,Marketing,Marketing Specialist,L1,PROJ_014,Learning Management System,HR,Low,2024,11,2024-11,2024,Q4,Capital,0.56,USD,3490.15,3826.41,336.26,Approved,2026-04-08 15:31:13
BUD00000026,EMP00190,pstevens190,Paul Stevens,DEPT_005,Human Resources,CHRO,M4,PROJ_015,Financial Reporting Automation,Finance,Medium,2024,7,2024-07,2024,Q3,Overtime,0.57,USD,5140.36,5437.61,297.25,Rejected,2026-04-08 15:31:13
BUD00000027,EMP00097,nroberts097,Nathan Roberts,DEPT_008,Customer Success,Customer Success Manager,L2,PROJ_004,Data Warehouse Modernization,Infrastructure,High,2024,2,2024-02,2024,Q1,Capital,0.8,USD,6891.53,6575.65,-315.88,Approved,2026-04-08 15:31:13
BUD00000028,EMP00008,jvargas008,Julie Vargas,DEPT_010,Research & Development,VP of Research,M4,PROJ_015,Financial Reporting Automation,Finance,Medium,2024,12,2024-12,2024,Q4,Contractor,0.5,USD,25340.69,23280.25,-2060.44,Approved,2026-04-08 15:31:13
BUD00000029,EMP00150,jfoster150,James Foster,DEPT_002,Product Management,Director of Product,M3,PROJ_010,DevOps Automation,Infrastructure,Medium,2024,5,2024-05,2024,Q2,Headcount,0.52,USD,16765.36,15106.08,-1659.28,Approved,2026-04-08 15:31:13
BUD00000030,EMP00151,mreed151,Michelle Reed,DEPT_007,Operations,COO,M4,PROJ_003,Mobile App Redesign,Product,Medium,2024,10,2024-10,2024,Q4,Contractor,0.73,USD,54527.54,52493.62,-2033.92,Approved,2026-04-08 15:31:13
BUD00000031,EMP00139,swilson139,Stephanie Wilson,DEPT_009,Legal,Legal Counsel,L2,PROJ_009,Employee Wellness Program,HR,Low,2024,11,2024-11,2024,Q4,Overtime,0.5,USD,1896.21,1753.58,-142.63,Approved,2026-04-08 15:31:13
BUD00000032,EMP00083,dgomez083,Denise Gomez,DEPT_001,Engineering,Software Engineer I,L1,PROJ_004,Data Warehouse Modernization,Infrastructure,High,2024,8,2024-08,2024,Q3,Operating,0.96,USD,1261.16,1439.14,177.98,Approved,2026-04-08 15:31:13
BUD00000033,EMP00120,gjones120,Gregory Jones,DEPT_006,Finance,Finance Manager,L3,PROJ_009,Employee Wellness Program,HR,Low,2024,3,2024-03,2024,Q1,Operating,0.67,USD,1295.36,1455.32,159.96,Approved,2026-04-08 15:31:13
BUD00000034,EMP00037,jbailey037,Jason Bailey,DEPT_007,Operations,COO,M4,PROJ_006,Security Compliance 2024,Compliance,High,2024,5,2024-05,2024,Q2,Contractor,0.55,USD,40635.79,40518.68,-117.11,Pending,2026-04-08 15:31:13
BUD00000035,EMP00136,dford136,Donna Ford,DEPT_006,Finance,Director of Finance,M3,PROJ_011,API Gateway Implementation,Infrastructure,High,2024,8,2024-08,2024,Q3,Contractor,0.77,USD,29525.07,27496.05,-2029.02,Pending,2026-04-08 15:31:13
BUD00000036,EMP00118,sallen118,Sandra Allen,DEPT_003,Sales,VP of Sales,M4,PROJ_014,Learning Management System,HR,Low,2024,1,2024-01,2024,Q1,Contractor,0.85,USD,39742.6,34131.75,-5610.85,Approved,2026-04-08 15:31:13
BUD00000037,EMP00117,jthomas117,Julia Thomas,DEPT_006,Finance,Director of Finance,M3,PROJ_004,Data Warehouse Modernization,Infrastructure,High,2024,7,2024-07,2024,Q3,Overtime,0.66,USD,3979.47,3764.86,-214.61,Approved,2026-04-08 15:31:13
BUD00000038,EMP00105,kcollins105,Kyle Collins,DEPT_003,Sales,VP of Sales,M4,PROJ_004,Data Warehouse Modernization,Infrastructure,High,2024,1,2024-01,2024,Q1,Capital,0.37,USD,11900.62,10718.38,-1182.24,Pending,2026-04-08 15:31:13
BUD00000039,EMP00066,jhill066,Jesse Hill,DEPT_003,Sales,Account Executive,L2,PROJ_011,API Gateway Implementation,Infrastructure,High,2024,6,2024-06,2024,Q2,Headcount,0.34,USD,3320.61,3165.24,-155.37,Approved,2026-04-08 15:31:13
BUD00000040,EMP00064,ohill064,Olivia Hill,DEPT_009,Legal,General Counsel,M4,PROJ_014,Learning Management System,HR,Low,2024,9,2024-09,2024,Q3,Overtime,0.59,USD,7728.63,7027.73,-700.9,Approved,2026-04-08 15:31:13
BUD00000041,EMP00039,dbrown039,Danielle Brown,DEPT_008,Customer Success,Director of Customer Success,M3,PROJ_001,Cloud Infrastructure Migration,Infrastructure,High,2024,3,2024-03,2024,Q1,Headcount,0.54,USD,10531.58,9895.93,-635.65,Rejected,2026-04-08 15:31:13
BUD00000042,EMP00123,creed123,Carl Reed,DEPT_005,Human Resources,Senior HR Business Partner,L3,PROJ_010,DevOps Automation,Infrastructure,Medium,2024,8,2024-08,2024,Q3,Operating,0.48,USD,855.51,928.96,73.45,Approved,2026-04-08 15:31:13
BUD00000043,EMP00176,tprice176,Tiffany Price,DEPT_003,Sales,Regional Sales Director,M2,PROJ_005,Customer Portal Enhancement,Product,Medium,2024,4,2024-04,2024,Q2,Overtime,0.54,USD,3948.34,3736.72,-211.62,Approved,2026-04-08 15:31:13
BUD00000044,EMP00194,sromero194,Scott Romero,DEPT_001,Engineering,Engineering Manager,M1,PROJ_010,DevOps Automation,Infrastructure,Medium,2024,5,2024-05,2024,Q2,Operating,0.72,USD,1767.73,2008.0,240.27,Approved,2026-04-08 15:31:13
BUD00000045,EMP00100,rfreeman100,Ryan Freeman,DEPT_008,Customer Success,Customer Success Associate,L1,PROJ_011,API Gateway Implementation,Infrastructure,High,2024,6,2024-06,2024,Q2,Headcount,0.81,USD,3882.4,4180.88,298.48,Approved,2026-04-08 15:31:13
BUD00000046,EMP00030,jalvarez030,Judith Alvarez,DEPT_001,Engineering,Senior Engineering Manager,M2,PROJ_001,Cloud Infrastructure Migration,Infrastructure,High,2024,12,2024-12,2024,Q4,Overtime,0.5,USD,3605.59,3895.46,289.87,Approved,2026-04-08 15:31:13
BUD00000047,EMP00143,emurphy143,Edward Murphy,DEPT_007,Operations,Operations Manager,L3,PROJ_013,Supply Chain Optimization,Operations,High,2024,11,2024-11,2024,Q4,Operating,0.83,USD,1134.32,1299.05,164.73,Rejected,2026-04-08 15:31:13
BUD00000048,EMP00082,mhenderson082,Madison Henderson,DEPT_008,Customer Success,Director of Customer Success,M3,PROJ_003,Mobile App Redesign,Product,Medium,2024,5,2024-05,2024,Q2,Operating,0.63,USD,1520.91,1590.82,69.91,Approved,2026-04-08 15:31:13
BUD00000049,EMP00195,scruz195,Samantha Cruz,DEPT_003,Sales,Account Executive,L2,PROJ_003,Mobile App Redesign,Product,Medium,2024,7,2024-07,2024,Q3,Operating,0.6,USD,865.32,896.05,30.73,Pending,2026-04-08 15:31:13
BUD00000050,EMP00035,gmitchell035,Gary Mitchell,DEPT_005,Human Resources,CHRO,M4,PROJ_010,DevOps Automation,Infrastructure,Medium,2024,1,2024-01,2024,Q1,Overtime,0.97,USD,9762.47,9918.29,155.82,Rejected,2026-04-08 15:31:13
BUD00000051,EMP00162,awebb162,Ashley Webb,DEPT_002,Product Management,Senior Product Manager,L3,PROJ_015,Financial Reporting Automation,Finance,Medium,2024,9,2024-09,2024,Q3,Contractor,0.36,USD,7362.41,8441.6,1079.19,Approved,2026-04-08 15:31:13
BUD00000052,EMP00127,ljimenez127,Linda Jimenez,DEPT_006,Finance,Finance Manager,L3,PROJ_009,Employee Wellness Program,HR,Low,2024,8,2024-08,2024,Q3,Capital,0.67,USD,8493.87,7455.68,-1038.19,Rejected,2026-04-08 15:31:13
BUD00000053,EMP00200,jortiz200,Juan Ortiz,DEPT_006,Finance,Director of Finance,M3,PROJ_009,Employee Wellness Program,HR,Low,2024,1,2024-01,2024,Q1,Overtime,0.88,USD,5258.09,4551.04,-707.05,Approved,2026-04-08 15:31:13
BUD00000054,EMP00079,ckennedy079,Cynthia Kennedy,DEPT_004,Marketing,Director of Marketing,M3,PROJ_010,DevOps Automation,Infrastructure,Medium,2024,4,2024-04,2024,Q2,Headcount,0.62,USD,13302.1,14532.09,1229.99,Approved,2026-04-08 15:31:13
BUD00000055,EMP00043,lwatson043,Lisa Watson,DEPT_006,Finance,Senior Financial Analyst,L2,PROJ_009,Employee Wellness Program,HR,Low,2024,5,2024-05,2024,Q2,Headcount,0.79,USD,8304.81,9204.72,899.91,Pending,2026-04-08 15:31:13
BUD00000056,EMP00031,callen031,Cynthia Allen,DEPT_010,Research & Development,VP of Research,M4,PROJ_007,Salesforce Integration,Integration,Medium,2024,8,2024-08,2024,Q3,Operating,0.28,USD,1572.46,1483.06,-89.4,Rejected,2026-04-08 15:31:13
BUD00000057,EMP00174,scox174,Susan Cox,DEPT_007,Operations,Operations Specialist,L2,PROJ_006,Security Compliance 2024,Compliance,High,2024,3,2024-03,2024,Q1,Overtime,0.98,USD,1708.33,1926.55,218.22,Approved,2026-04-08 15:31:13
BUD00000058,EMP00151,mreed151,Michelle Reed,DEPT_007,Operations,COO,M4,PROJ_006,Security Compliance 2024,Compliance,High,2024,12,2024-12,2024,Q4,Contractor,0.38,USD,28384.2,26137.62,-2246.58,Rejected,2026-04-08 15:31:13
BUD00000059,EMP00005,mreynolds005,Megan Reynolds,DEPT_008,Customer Success,Customer Success Associate,L1,PROJ_004,Data Warehouse Modernization,Infrastructure,High,2024,2,2024-02,2024,Q1,Operating,0.61,USD,434.62,462.33,27.71,Approved,2026-04-08 15:31:13
BUD00000060,EMP00080,staylor080,Samantha Taylor,DEPT_010,Research & Development,Principal Research Scientist,L4,PROJ_003,Mobile App Redesign,Product,Medium,2024,4,2024-04,2024,Q2,Contractor,0.69,USD,27930.33,24070.28,-3860.05,Approved,2026-04-08 15:31:13
BUD00000061,EMP00025,bkelly025,Brittany Kelly,DEPT_007,Operations,Operations Manager,L3,PROJ_015,Financial Reporting Automation,Finance,Medium,2024,7,2024-07,2024,Q3,Contractor,0.67,USD,9210.91,8794.2,-416.71,Pending,2026-04-08 15:31:13
BUD00000062,EMP00029,hramirez029,Hannah Ramirez,DEPT_001,Engineering,Principal Engineer,L5,PROJ_004,Data Warehouse Modernization,Infrastructure,High,2024,4,2024-04,2024,Q2,Capital,0.57,USD,16172.23,15304.55,-867.68,Approved,2026-04-08 15:31:13
BUD00000063,EMP00197,jnguyen197,Joe Nguyen,DEPT_003,Sales,Sales Manager,M1,PROJ_010,DevOps Automation,Infrastructure,Medium,2024,12,2024-12,2024,Q4,Headcount,0.28,USD,3747.61,4107.86,360.25,Approved,2026-04-08 15:31:13
BUD00000064,EMP00027,ncooper027,Nicole Cooper,DEPT_004,Marketing,CMO,M4,PROJ_014,Learning Management System,HR,Low,2024,9,2024-09,2024,Q3,Operating,0.75,USD,2913.68,3234.5,320.82,Approved,2026-04-08 15:31:13
BUD00000065,EMP00183,nmurphy183,Nicholas Murphy,DEPT_007,Operations,Operations Specialist,L2,PROJ_001,Cloud Infrastructure Migration,Infrastructure,High,2024,4,2024-04,2024,Q2,Overtime,0.36,USD,721.46,827.95,106.49,Rejected,2026-04-08 15:31:13
BUD00000066,EMP00022,djames022,Douglas James,DEPT_005,Human Resources,CHRO,M4,PROJ_001,Cloud Infrastructure Migration,Infrastructure,High,2024,5,2024-05,2024,Q2,Headcount,0.35,USD,11742.44,12740.5,998.06,Approved,2026-04-08 15:31:13
BUD00000067,EMP00085,jcrawford085,Jordan Crawford,DEPT_003,Sales,Account Executive,L2,PROJ_003,Mobile App Redesign,Product,Medium,2024,12,2024-12,2024,Q4,Overtime,0.43,USD,871.51,888.75,17.24,Approved,2026-04-08 15:31:13
BUD00000068,EMP00136,dford136,Donna Ford,DEPT_006,Finance,Director of Finance,M3,PROJ_012,Market Analysis Tool,Product,Medium,2024,12,2024-12,2024,Q4,Operating,0.61,USD,2339.0,2370.67,31.67,Approved,2026-04-08 15:31:13
BUD00000069,EMP00194,sromero194,Scott Romero,DEPT_001,Engineering,Engineering Manager,M1,PROJ_005,Customer Portal Enhancement,Product,Medium,2024,6,2024-06,2024,Q2,Headcount,0.79,USD,12930.65,13129.08,198.43,Approved,2026-04-08 15:31:13
BUD00000070,EMP00156,krichardson156,Keith Richardson,DEPT_001,Engineering,Senior Engineering Manager,M2,PROJ_010,DevOps Automation,Infrastructure,Medium,2024,6,2024-06,2024,Q2,Overtime,0.52,USD,4270.59,4552.17,281.58,Rejected,2026-04-08 15:31:13
BUD00000071,EMP00065,awalker065,Aaron Walker,DEPT_005,Human Resources,Senior HR Business Partner,L3,PROJ_010,DevOps Automation,Infrastructure,Medium,2024,7,2024-07,2024,Q3,Operating,0.99,USD,1993.29,1896.6,-96.69,Approved,2026-04-08 15:31:13
BUD00000072,EMP00027,ncooper027,Nicole Cooper,DEPT_004,Marketing,CMO,M4,PROJ_001,Cloud Infrastructure Migration,Infrastructure,High,2024,10,2024-10,2024,Q4,Contractor,0.71,USD,27582.89,28084.91,502.02,Rejected,2026-04-08 15:31:13
BUD00000073,EMP00012,dwebb012,Douglas Webb,DEPT_006,Finance,CFO,M4,PROJ_005,Customer Portal Enhancement,Product,Medium,2024,5,2024-05,2024,Q2,Capital,0.74,USD,30687.0,33772.72,3085.72,Approved,2026-04-08 15:31:13
BUD00000074,EMP00057,akelly057,Aaron Kelly,DEPT_004,Marketing,Director of Marketing,M3,PROJ_015,Financial Reporting Automation,Finance,Medium,2024,2,2024-02,2024,Q1,Operating,0.92,USD,3138.35,2938.75,-199.6,Pending,2026-04-08 15:31:13
BUD00000075,EMP00159,lbell159,Lauren Bell,DEPT_001,Engineering,Engineering Manager,M1,PROJ_006,Security Compliance 2024,Compliance,High,2024,4,2024-04,2024,Q2,Capital,0.93,USD,15687.32,16603.45,916.13,Pending,2026-04-08 15:31:13
BUD00000076,EMP00125,nmitchell125,Nicholas Mitchell,DEPT_001,Engineering,Principal Engineer,L5,PROJ_010,DevOps Automation,Infrastructure,Medium,2024,5,2024-05,2024,Q2,Overtime,0.63,USD,5043.12,5318.29,275.17,Rejected,2026-04-08 15:31:13
BUD00000077,EMP00136,dford136,Donna Ford,DEPT_006,Finance,Director of Finance,M3,PROJ_007,Salesforce Integration,Integration,Medium,2024,10,2024-10,2024,Q4,Contractor,0.96,USD,36810.48,32169.68,-4640.8,Approved,2026-04-08 15:31:13
BUD00000078,EMP00048,kross048,Kathleen Ross,DEPT_003,Sales,Sales Manager,M1,PROJ_015,Financial Reporting Automation,Finance,Medium,2024,1,2024-01,2024,Q1,Overtime,0.39,USD,1898.22,1759.0,-139.22,Rejected,2026-04-08 15:31:13
BUD00000079,EMP00020,ryoung020,Ronald Young,DEPT_001,Engineering,Software Engineer I,L1,PROJ_006,Security Compliance 2024,Compliance,High,2024,11,2024-11,2024,Q4,Overtime,0.51,USD,1293.54,1416.3,122.76,Approved,2026-04-08 15:31:13
BUD00000080,EMP00095,stucker095,Scott Tucker,DEPT_005,Human Resources,HR Business Partner,L2,PROJ_007,Salesforce Integration,Integration,Medium,2024,7,2024-07,2024,Q3,Headcount,0.69,USD,6529.3,5979.69,-549.61,Approved,2026-04-08 15:31:13
BUD00000081,EMP00078,aking078,Anna King,DEPT_002,Product Management,VP of Product,M4,PROJ_011,API Gateway Implementation,Infrastructure,High,2024,10,2024-10,2024,Q4,Headcount,0.93,USD,28485.05,26658.93,-1826.12,Approved,2026-04-08 15:31:13
BUD00000082,EMP00096,othompson096,Olivia Thompson,DEPT_005,Human Resources,HR Coordinator,L1,PROJ_011,API Gateway Implementation,Infrastructure,High,2024,5,2024-05,2024,Q2,Contractor,0.54,USD,3618.61,3101.63,-516.98,Rejected,2026-04-08 15:31:13
BUD00000083,EMP00193,jmorris193,Julie Morris,DEPT_010,Research & Development,Principal Research Scientist,L4,PROJ_014,Learning Management System,HR,Low,2024,2,2024-02,2024,Q1,Headcount,0.72,USD,23656.08,21075.47,-2580.61,Approved,2026-04-08 15:31:13
BUD00000084,EMP00180,jhenderson180,Joshua Henderson,DEPT_006,Finance,Senior Financial Analyst,L2,PROJ_013,Supply Chain Optimization,Operations,High,2024,7,2024-07,2024,Q3,Capital,0.73,USD,6177.38,5808.98,-368.4,Approved,2026-04-08 15:31:13
BUD00000085,EMP00123,creed123,Carl Reed,DEPT_005,Human Resources,Senior HR Business Partner,L3,PROJ_014,Learning Management System,HR,Low,2024,12,2024-12,2024,Q4,Headcount,0.91,USD,10812.7,11078.76,266.06,Approved,2026-04-08 15:31:13
BUD00000086,EMP00152,dmiller152,Dorothy Miller,DEPT_005,Human Resources,CHRO,M4,PROJ_013,Supply Chain Optimization,Operations,High,2024,12,2024-12,2024,Q4,Operating,0.4,USD,2414.61,2217.77,-196.84,Pending,2026-04-08 15:31:13
BUD00000087,EMP00059,mhernandez059,Melissa Hernandez,DEPT_005,Human Resources,CHRO,M4,PROJ_008,Global Expansion Strategy,Strategy,High,2024,11,2024-11,2024,Q4,Headcount,0.39,USD,15227.16,15890.9,663.74,Rejected,2026-04-08 15:31:13
BUD00000088,EMP00020,ryoung020,Ronald Young,DEPT_001,Engineering,Software Engineer I,L1,PROJ_015,Financial Reporting Automation,Finance,Medium,2024,2,2024-02,2024,Q1,Capital,0.54,USD,4565.43,4794.63,229.2,Pending,2026-04-08 15:31:13
BUD00000089,EMP00075,bbryant075,Brenda Bryant,DEPT_003,Sales,Account Executive,L2,PROJ_008,Global Expansion Strategy,Strategy,High,2024,9,2024-09,2024,Q3,Operating,0.59,USD,649.15,621.3,-27.85,Approved,2026-04-08 15:31:13
BUD00000090,EMP00060,ccook060,Catherine Cook,DEPT_007,Operations,Operations Manager,L3,PROJ_006,Security Compliance 2024,Compliance,High,2024,12,2024-12,2024,Q4,Contractor,0.29,USD,3701.52,3308.78,-392.74,Approved,2026-04-08 15:31:13
BUD00000091,EMP00185,awatson185,Ann Watson,DEPT_006,Finance,CFO,M4,PROJ_014,Learning Management System,HR,Low,2024,6,2024-06,2024,Q2,Contractor,0.44,USD,29490.51,32017.29,2526.78,Approved,2026-04-08 15:31:13
BUD00000092,EMP00118,sallen118,Sandra Allen,DEPT_003,Sales,VP of Sales,M4,PROJ_008,Global Expansion Strategy,Strategy,High,2024,1,2024-01,2024,Q1,Overtime,0.44,USD,4114.53,3619.32,-495.21,Rejected,2026-04-08 15:31:13
BUD00000093,EMP00149,ajames149,Aaron James,DEPT_004,Marketing,Director of Marketing,M3,PROJ_006,Security Compliance 2024,Compliance,High,2024,6,2024-06,2024,Q2,Overtime,0.86,USD,5949.95,6302.91,352.96,Pending,2026-04-08 15:31:13
BUD00000094,EMP00002,aromero002,Amanda Romero,DEPT_009,Legal,General Counsel,M4,PROJ_009,Employee Wellness Program,HR,Low,2024,10,2024-10,2024,Q4,Contractor,0.38,USD,18991.26,17429.93,-1561.33,Approved,2026-04-08 15:31:13
BUD00000095,EMP00164,hjackson164,Hannah Jackson,DEPT_005,Human Resources,CHRO,M4,PROJ_012,Market Analysis Tool,Product,Medium,2024,11,2024-11,2024,Q4,Contractor,0.79,USD,33037.11,30156.8,-2880.31,Approved,2026-04-08 15:31:13
BUD00000096,EMP00061,jrussell061,James Russell,DEPT_001,Engineering,Director of Engineering,M3,PROJ_004,Data Warehouse Modernization,Infrastructure,High,2024,7,2024-07,2024,Q3,Contractor,0.58,USD,25918.32,29348.98,3430.66,Approved,2026-04-08 15:31:13
BUD00000097,EMP00088,jgarcia088,Joseph Garcia,DEPT_003,Sales,Sales Development Representative,L1,PROJ_010,DevOps Automation,Infrastructure,Medium,2024,5,2024-05,2024,Q2,Overtime,0.59,USD,989.52,1023.65,34.13,Rejected,2026-04-08 15:31:13
BUD00000098,EMP00154,bdavis154,Betty Davis,DEPT_006,Finance,Director of Finance,M3,PROJ_014,Learning Management System,HR,Low,2024,12,2024-12,2024,Q4,Headcount,0.6,USD,10513.5,9138.63,-1374.87,Approved,2026-04-08 15:31:13
BUD00000099,EMP00151,mreed151,Michelle Reed,DEPT_007,Operations,COO,M4,PROJ_002,AI Platform Development,Product,High,2024,1,2024-01,2024,Q1,Operating,0.57,USD,4257.63,3641.6,-616.03,Approved,2026-04-08 15:31:13
BUD00000100,EMP00134,clee134,Charles Lee,DEPT_010,Research & Development,VP of Research,M4,PROJ_002,AI Platform Development,Product,High,2024,9,2024-09,2024,Q3,Operating,0.84,USD,5514.57,5989.68,475.11,Approved,2026-04-08 15:31:13
BUD00000101,EMP00084,cprice084,Cheryl Price,DEPT_002,Product Management,VP of Product,M4,PROJ_005,Customer Portal Enhancement,Product,Medium,2024,6,2024-06,2024,Q2,Headcount,0.92,USD,30791.1,29481.37,-1309.73,Approved,2026-04-08 15:31:13
BUD00000102,EMP00163,amurray163,Alexander Murray,DEPT_006,Finance,Senior Financial Analyst,L2,PROJ_006,Security Compliance 2024,Compliance,High,2024,9,2024-09,2024,Q3,Contractor,0.49,USD,7403.95,6734.9,-669.05,Rejected,2026-04-08 15:31:13
BUD00000103,EMP00107,ddavis107,Danielle Davis,DEPT_004,Marketing,Director of Marketing,M3,PROJ_007,Salesforce Integration,Integration,Medium,2024,9,2024-09,2024,Q3,Operating,0.44,USD,1318.98,1226.33,-92.65,Approved,2026-04-08 15:31:13
BUD00000104,EMP00110,scollins110,Steven Collins,DEPT_007,Operations,Operations Manager,L3,PROJ_011,API Gateway Implementation,Infrastructure,High,2024,11,2024-11,2024,Q4,Operating,0.52,USD,681.55,609.45,-72.1,Approved,2026-04-08 15:31:13
BUD00000105,EMP00079,ckennedy079,Cynthia Kennedy,DEPT_004,Marketing,Director of Marketing,M3,PROJ_012,Market Analysis Tool,Product,Medium,2024,6,2024-06,2024,Q2,Headcount,0.85,USD,18236.75,18357.68,120.93,Approved,2026-04-08 15:31:13
BUD00000106,EMP00115,cgonzalez115,Cynthia Gonzalez,DEPT_002,Product Management,Associate Product Manager,L1,PROJ_012,Market Analysis Tool,Product,Medium,2024,1,2024-01,2024,Q1,Operating,0.86,USD,904.05,788.46,-115.59,Approved,2026-04-08 15:31:13
BUD00000107,EMP00007,ahoward007,Ann Howard,DEPT_007,Operations,Operations Associate,L1,PROJ_008,Global Expansion Strategy,Strategy,High,2024,3,2024-03,2024,Q1,Headcount,0.64,USD,2803.04,2526.87,-276.17,Approved,2026-04-08 15:31:13
BUD00000108,EMP00037,jbailey037,Jason Bailey,DEPT_007,Operations,COO,M4,PROJ_007,Salesforce Integration,Integration,Medium,2024,5,2024-05,2024,Q2,Contractor,0.52,USD,38419.29,40765.45,2346.16,Approved,2026-04-08 15:31:13
BUD00000109,EMP00188,krivera188,Karen Rivera,DEPT_001,Engineering,Senior Software Engineer,L3,PROJ_011,API Gateway Implementation,Infrastructure,High,2024,2,2024-02,2024,Q1,Contractor,0.4,USD,8527.69,8116.89,-410.8,Rejected,2026-04-08 15:31:13
BUD00000110,EMP00026,bbryant026,Beverly Bryant,DEPT_002,Product Management,VP of Product,M4,PROJ_001,Cloud Infrastructure Migration,Infrastructure,High,2024,3,2024-03,2024,Q1,Headcount,0.28,USD,9232.88,7858.24,-1374.64,Rejected,2026-04-08 15:31:13
BUD00000111,EMP00156,krichardson156,Keith Richardson,DEPT_001,Engineering,Senior Engineering Manager,M2,PROJ_014,Learning Management System,HR,Low,2024,12,2024-12,2024,Q4,Overtime,0.5,USD,4106.34,4077.52,-28.82,Approved,2026-04-08 15:31:13
BUD00000112,EMP00090,jclark090,Joan Clark,DEPT_009,Legal,Legal Counsel,L2,PROJ_015,Financial Reporting Automation,Finance,Medium,2024,6,2024-06,2024,Q2,Headcount,0.64,USD,8867.95,9921.56,1053.61,Approved,2026-04-08 15:31:13
BUD00000113,EMP00077,bjordan077,Brandon Jordan,DEPT_001,Engineering,Staff Engineer,L4,PROJ_008,Global Expansion Strategy,Strategy,High,2024,2,2024-02,2024,Q1,Headcount,0.7,USD,14215.48,16188.94,1973.46,Approved,2026-04-08 15:31:13
BUD00000114,EMP00114,wcollins114,William Collins,DEPT_005,Human Resources,Director of HR,M3,PROJ_014,Learning Management System,HR,Low,2024,12,2024-12,2024,Q4,Overtime,0.95,USD,4592.37,4186.88,-405.49,Approved,2026-04-08 15:31:13
BUD00000115,EMP00104,jhernandez104,Jonathan Hernandez,DEPT_004,Marketing,Director of Marketing,M3,PROJ_003,Mobile App Redesign,Product,Medium,2024,9,2024-09,2024,Q3,Contractor,0.54,USD,13602.87,12679.97,-922.9,Pending,2026-04-08 15:31:13
BUD00000116,EMP00092,dstewart092,Debra Stewart,DEPT_002,Product Management,Associate Product Manager,L1,PROJ_007,Salesforce Integration,Integration,Medium,2024,5,2024-05,2024,Q2,Overtime,0.41,USD,984.91,955.53,-29.38,Rejected,2026-04-08 15:31:13
BUD00000117,EMP00023,aevans023,Adam Evans,DEPT_010,Research & Development,Senior Research Scientist,L3,PROJ_005,Customer Portal Enhancement,Product,Medium,2024,3,2024-03,2024,Q1,Overtime,0.46,USD,2983.09,3125.76,142.67,Approved,2026-04-08 15:31:13
BUD00000118,EMP00096,othompson096,Olivia Thompson,DEPT_005,Human Resources,HR Coordinator,L1,PROJ_010,DevOps Automation,Infrastructure,Medium,2024,11,2024-11,2024,Q4,Headcount,0.77,USD,3439.91,3308.06,-131.85,Approved,2026-04-08 15:31:13
BUD00000119,EMP00048,kross048,Kathleen Ross,DEPT_003,Sales,Sales Manager,M1,PROJ_012,Market Analysis Tool,Product,Medium,2024,11,2024-11,2024,Q4,Capital,0.82,USD,13303.75,13005.5,-298.25,Approved,2026-04-08 15:31:13
BUD00000120,EMP00130,jyoung130,Jennifer Young,DEPT_008,Customer Success,Director of Customer Success,M3,PROJ_012,Market Analysis Tool,Product,Medium,2024,7,2024-07,2024,Q3,Headcount,0.54,USD,10704.06,11642.69,938.63,Rejected,2026-04-08 15:31:13
BUD00000121,EMP00057,akelly057,Aaron Kelly,DEPT_004,Marketing,Director of Marketing,M3,PROJ_005,Customer Portal Enhancement,Product,Medium,2024,7,2024-07,2024,Q3,Headcount,0.36,USD,8187.0,9187.35,1000.35,Pending,2026-04-08 15:31:13
BUD00000122,EMP00173,jscott173,Julia Scott,DEPT_009,Legal,Senior Legal Counsel,L3,PROJ_008,Global Expansion Strategy,Strategy,High,2024,8,2024-08,2024,Q3,Capital,0.66,USD,12117.16,11638.66,-478.5,Approved,2026-04-08 15:31:13
BUD00000123,EMP00176,tprice176,Tiffany Price,DEPT_003,Sales,Regional Sales Director,M2,PROJ_002,AI Platform Development,Product,High,2024,4,2024-04,2024,Q2,Capital,0.8,USD,19498.0,18001.43,-1496.57,Approved,2026-04-08 15:31:13
BUD00000124,EMP00022,djames022,Douglas James,DEPT_005,Human Resources,CHRO,M4,PROJ_009,Employee Wellness Program,HR,Low,2024,8,2024-08,2024,Q3,Capital,0.52,USD,17445.91,16977.37,-468.54,Pending,2026-04-08 15:31:13
BUD00000125,EMP00176,tprice176,Tiffany Price,DEPT_003,Sales,Regional Sales Director,M2,PROJ_007,Salesforce Integration,Integration,Medium,2024,11,2024-11,2024,Q4,Operating,0.66,USD,2412.88,2466.3,53.42,Pending,2026-04-08 15:31:13
BUD00000126,EMP00058,jparker058,Joyce Parker,DEPT_007,Operations,COO,M4,PROJ_012,Market Analysis Tool,Product,Medium,2024,3,2024-03,2024,Q1,Capital,0.9,USD,40011.08,41142.52,1131.44,Approved,2026-04-08 15:31:13
BUD00000127,EMP00089,rcarter089,Roy Carter,DEPT_004,Marketing,Marketing Specialist,L1,PROJ_009,Employee Wellness Program,HR,Low,2024,4,2024-04,2024,Q2,Capital,0.34,USD,2119.02,1976.15,-142.87,Approved,2026-04-08 15:31:13
BUD00000128,EMP00079,ckennedy079,Cynthia Kennedy,DEPT_004,Marketing,Director of Marketing,M3,PROJ_015,Financial Reporting Automation,Finance,Medium,2024,4,2024-04,2024,Q2,Contractor,0.85,USD,27355.12,30169.0,2813.88,Approved,2026-04-08 15:31:13
BUD00000129,EMP00010,tmartinez010,Timothy Martinez,DEPT_004,Marketing,CMO,M4,PROJ_015,Financial Reporting Automation,Finance,Medium,2024,6,2024-06,2024,Q2,Headcount,0.5,USD,20509.79,19867.46,-642.33,Approved,2026-04-08 15:31:13
BUD00000130,EMP00174,scox174,Susan Cox,DEPT_007,Operations,Operations Specialist,L2,PROJ_013,Supply Chain Optimization,Operations,High,2024,10,2024-10,2024,Q4,Overtime,0.32,USD,557.82,608.61,50.79,Approved,2026-04-08 15:31:13
BUD00000131,EMP00094,mramos094,Madison Ramos,DEPT_002,Product Management,Director of Product,M3,PROJ_005,Customer Portal Enhancement,Product,Medium,2024,11,2024-11,2024,Q4,Headcount,0.33,USD,9602.81,10106.83,504.02,Approved,2026-04-08 15:31:13
BUD00000132,EMP00036,award036,Amy Ward,DEPT_003,Sales,Account Executive,L2,PROJ_007,Salesforce Integration,Integration,Medium,2024,4,2024-04,2024,Q2,Operating,0.36,USD,524.37,540.3,15.93,Approved,2026-04-08 15:31:13
BUD00000133,EMP00006,sruiz006,Sarah Ruiz,DEPT_006,Finance,Finance Manager,L3,PROJ_001,Cloud Infrastructure Migration,Infrastructure,High,2024,4,2024-04,2024,Q2,Overtime,0.74,USD,2991.73,3379.61,387.88,Approved,2026-04-08 15:31:13
BUD00000134,EMP00179,dherrera179,Donna Herrera,DEPT_002,Product Management,Director of Product,M3,PROJ_013,Supply Chain Optimization,Operations,High,2024,3,2024-03,2024,Q1,Capital,0.28,USD,6940.57,7622.43,681.86,Pending,2026-04-08 15:31:13
BUD00000135,EMP00100,rfreeman100,Ryan Freeman,DEPT_008,Customer Success,Customer Success Associate,L1,PROJ_011,API Gateway Implementation,Infrastructure,High,2024,9,2024-09,2024,Q3,Overtime,0.95,USD,1366.03,1177.64,-188.39,Approved,2026-04-08 15:31:13
BUD00000136,EMP00109,jhunter109,Joseph Hunter,DEPT_003,Sales,Regional Sales Director,M2,PROJ_009,Employee Wellness Program,HR,Low,2024,2,2024-02,2024,Q1,Overtime,0.66,USD,3368.84,2934.4,-434.44,Approved,2026-04-08 15:31:13
BUD00000137,EMP00167,ewhite167,Edward White,DEPT_007,Operations,Operations Specialist,L2,PROJ_004,Data Warehouse Modernization,Infrastructure,High,2024,3,2024-03,2024,Q1,Contractor,0.43,USD,3814.7,3768.11,-46.59,Approved,2026-04-08 15:31:13
BUD00000138,EMP00112,mdavis112,Martha Davis,DEPT_003,Sales,Regional Sales Director,M2,PROJ_009,Employee Wellness Program,HR,Low,2024,7,2024-07,2024,Q3,Capital,0.91,USD,18346.89,16410.8,-1936.09,Approved,2026-04-08 15:31:13
BUD00000139,EMP00090,jclark090,Joan Clark,DEPT_009,Legal,Legal Counsel,L2,PROJ_003,Mobile App Redesign,Product,Medium,2024,5,2024-05,2024,Q2,Overtime,0.7,USD,2909.8,2836.29,-73.51,Approved,2026-04-08 15:31:13
BUD00000140,EMP00116,sthompson116,Sharon Thompson,DEPT_009,Legal,General Counsel,M4,PROJ_005,Customer Portal Enhancement,Product,Medium,2024,8,2024-08,2024,Q3,Capital,0.67,USD,30630.67,33331.3,2700.63,Pending,2026-04-08 15:31:13
BUD00000141,EMP00064,ohill064,Olivia Hill,DEPT_009,Legal,General Counsel,M4,PROJ_010,DevOps Automation,Infrastructure,Medium,2024,1,2024-01,2024,Q1,Capital,0.26,USD,11352.79,11784.92,432.13,Pending,2026-04-08 15:31:13
BUD00000142,EMP00149,ajames149,Aaron James,DEPT_004,Marketing,Director of Marketing,M3,PROJ_015,Financial Reporting Automation,Finance,Medium,2024,6,2024-06,2024,Q2,Operating,0.79,USD,2732.83,2487.01,-245.82,Approved,2026-04-08 15:31:13
BUD00000143,EMP00101,aflores101,Amy Flores,DEPT_002,Product Management,Senior Product Manager,L3,PROJ_003,Mobile App Redesign,Product,Medium,2024,10,2024-10,2024,Q4,Operating,0.99,USD,2259.42,2113.01,-146.41,Rejected,2026-04-08 15:31:13
BUD00000144,EMP00156,krichardson156,Keith Richardson,DEPT_001,Engineering,Senior Engineering Manager,M2,PROJ_011,API Gateway Implementation,Infrastructure,High,2024,10,2024-10,2024,Q4,Overtime,0.88,USD,7227.15,6296.93,-930.22,Pending,2026-04-08 15:31:13
BUD00000145,EMP00023,aevans023,Adam Evans,DEPT_010,Research & Development,Senior Research Scientist,L3,PROJ_007,Salesforce Integration,Integration,Medium,2024,10,2024-10,2024,Q4,Capital,0.68,USD,14699.28,15671.65,972.37,Approved,2026-04-08 15:31:13
BUD00000146,EMP00092,dstewart092,Debra Stewart,DEPT_002,Product Management,Associate Product Manager,L1,PROJ_002,AI Platform Development,Product,High,2024,8,2024-08,2024,Q3,Contractor,0.29,USD,3483.23,3316.92,-166.31,Pending,2026-04-08 15:31:13
BUD00000147,EMP00184,nolson184,Natalie Olson,DEPT_002,Product Management,Director of Product,M3,PROJ_014,Learning Management System,HR,Low,2024,5,2024-05,2024,Q2,Overtime,0.83,USD,7454.93,6745.86,-709.07,Approved,2026-04-08 15:31:13
BUD00000148,EMP00116,sthompson116,Sharon Thompson,DEPT_009,Legal,General Counsel,M4,PROJ_002,AI Platform Development,Product,High,2024,2,2024-02,2024,Q1,Operating,0.46,USD,3154.5,3092.33,-62.17,Approved,2026-04-08 15:31:13
BUD00000149,EMP00092,dstewart092,Debra Stewart,DEPT_002,Product Management,Associate Product Manager,L1,PROJ_014,Learning Management System,HR,Low,2024,5,2024-05,2024,Q2,Capital,0.64,USD,5124.75,4811.78,-312.97,Pending,2026-04-08 15:31:13
BUD00000150,EMP00058,jparker058,Joyce Parker,DEPT_007,Operations,COO,M4,PROJ_012,Market Analysis Tool,Product,Medium,2024,12,2024-12,2024,Q4,Headcount,0.8,USD,35565.4,33005.47,-2559.93,Approved,2026-04-08 15:31:13
BUD00000151,EMP00086,jpeterson086,Joyce Peterson,DEPT_008,Customer Success,Customer Success Manager,L2,PROJ_005,Customer Portal Enhancement,Product,Medium,2024,3,2024-03,2024,Q1,Operating,0.5,USD,651.8,659.09,7.29,Approved,2026-04-08 15:31:13
BUD00000152,EMP00003,swalker003,Sean Walker,DEPT_003,Sales,VP of Sales,M4,PROJ_008,Global Expansion Strategy,Strategy,High,2024,7,2024-07,2024,Q3,Operating,0.33,USD,1644.87,1516.45,-128.42,Rejected,2026-04-08 15:31:13
BUD00000153,EMP00070,cmorris070,Carol Morris,DEPT_007,Operations,Operations Associate,L1,PROJ_011,API Gateway Implementation,Infrastructure,High,2024,7,2024-07,2024,Q3,Overtime,0.5,USD,739.2,778.29,39.09,Rejected,2026-04-08 15:31:13
BUD00000154,EMP00047,banderson047,Billy Anderson,DEPT_001,Engineering,Software Engineer II,L2,PROJ_007,Salesforce Integration,Integration,Medium,2024,5,2024-05,2024,Q2,Capital,0.47,USD,5540.28,5584.67,44.39,Approved,2026-04-08 15:31:13
BUD00000155,EMP00018,bnelson018,Brandon Nelson,DEPT_003,Sales,Senior Account Executive,L3,PROJ_008,Global Expansion Strategy,Strategy,High,2024,1,2024-01,2024,Q1,Overtime,0.37,USD,1465.21,1482.76,17.55,Pending,2026-04-08 15:31:13
BUD00000156,EMP00015,dellis015,Deborah Ellis,DEPT_003,Sales,Sales Development Representative,L1,PROJ_013,Supply Chain Optimization,Operations,High,2024,12,2024-12,2024,Q4,Overtime,0.75,USD,1095.39,1208.79,113.4,Approved,2026-04-08 15:31:13
BUD00000157,EMP00131,grodriguez131,George Rodriguez,DEPT_001,Engineering,Senior Engineering Manager,M2,PROJ_012,Market Analysis Tool,Product,Medium,2024,11,2024-11,2024,Q4,Capital,0.99,USD,22502.87,19937.22,-2565.65,Pending,2026-04-08 15:31:13
BUD00000158,EMP00034,ngarcia034,Noah Garcia,DEPT_003,Sales,Senior Account Executive,L3,PROJ_014,Learning Management System,HR,Low,2024,10,2024-10,2024,Q4,Headcount,0.27,USD,2964.76,3050.39,85.63,Approved,2026-04-08 15:31:13
BUD00000159,EMP00163,amurray163,Alexander Murray,DEPT_006,Finance,Senior Financial Analyst,L2,PROJ_004,Data Warehouse Modernization,Infrastructure,High,2024,1,2024-01,2024,Q1,Operating,0.46,USD,695.07,793.57,98.5,Approved,2026-04-08 15:31:13
BUD00000160,EMP00077,bjordan077,Brandon Jordan,DEPT_001,Engineering,Staff Engineer,L4,PROJ_001,Cloud Infrastructure Migration,Infrastructure,High,2024,12,2024-12,2024,Q4,Operating,0.96,USD,2924.33,3344.36,420.03,Approved,2026-04-08 15:31:13
BUD00000161,EMP00037,jbailey037,Jason Bailey,DEPT_007,Operations,COO,M4,PROJ_005,Customer Portal Enhancement,Product,Medium,2024,1,2024-01,2024,Q1,Operating,0.8,USD,5910.66,5121.87,-788.79,Approved,2026-04-08 15:31:13
BUD00000162,EMP00152,dmiller152,Dorothy Miller,DEPT_005,Human Resources,CHRO,M4,PROJ_003,Mobile App Redesign,Product,Medium,2024,1,2024-01,2024,Q1,Operating,0.68,USD,4104.85,3906.04,-198.81,Rejected,2026-04-08 15:31:13
BUD00000163,EMP00026,bbryant026,Beverly Bryant,DEPT_002,Product Management,VP of Product,M4,PROJ_005,Customer Portal Enhancement,Product,Medium,2024,9,2024-09,2024,Q3,Capital,0.69,USD,22752.46,24657.98,1905.52,Approved,2026-04-08 15:31:13
BUD00000164,EMP00136,dford136,Donna Ford,DEPT_006,Finance,Director of Finance,M3,PROJ_011,API Gateway Implementation,Infrastructure,High,2024,10,2024-10,2024,Q4,Overtime,0.78,USD,5981.7,6004.74,23.04,Approved,2026-04-08 15:31:13
BUD00000165,EMP00158,ncooper158,Natalie Cooper,DEPT_008,Customer Success,Customer Success Manager,L2,PROJ_002,AI Platform Development,Product,High,2024,3,2024-03,2024,Q1,Capital,0.61,USD,4398.96,4153.42,-245.54,Rejected,2026-04-08 15:31:13
BUD00000166,EMP00154,bdavis154,Betty Davis,DEPT_006,Finance,Director of Finance,M3,PROJ_014,Learning Management System,HR,Low,2024,10,2024-10,2024,Q4,Operating,0.6,USD,1577.02,1587.4,10.38,Approved,2026-04-08 15:31:13
BUD00000167,EMP00067,scastro067,Samantha Castro,DEPT_008,Customer Success,Senior Customer Success Manager,L3,PROJ_008,Global Expansion Strategy,Strategy,High,2024,5,2024-05,2024,Q2,Capital,0.33,USD,3996.82,3668.42,-328.4,Rejected,2026-04-08 15:31:13
BUD00000168,EMP00134,clee134,Charles Lee,DEPT_010,Research & Development,VP of Research,M4,PROJ_004,Data Warehouse Modernization,Infrastructure,High,2024,4,2024-04,2024,Q2,Contractor,0.99,USD,64993.12,56262.63,-8730.49,Approved,2026-04-08 15:31:13
BUD00000169,EMP00136,dford136,Donna Ford,DEPT_006,Finance,Director of Finance,M3,PROJ_009,Employee Wellness Program,HR,Low,2024,3,2024-03,2024,Q1,Capital,0.37,USD,9458.25,8229.6,-1228.65,Approved,2026-04-08 15:31:13
BUD00000170,EMP00132,nburns132,Nicholas Burns,DEPT_009,Legal,Legal Counsel,L2,PROJ_010,DevOps Automation,Infrastructure,Medium,2024,7,2024-07,2024,Q3,Headcount,0.73,USD,12967.78,12983.45,15.67,Rejected,2026-04-08 15:31:13
BUD00000171,EMP00075,bbryant075,Brenda Bryant,DEPT_003,Sales,Account Executive,L2,PROJ_010,DevOps Automation,Infrastructure,Medium,2024,1,2024-01,2024,Q1,Contractor,0.88,USD,9682.31,8898.55,-783.76,Approved,2026-04-08 15:31:13
BUD00000172,EMP00144,jdavis144,Judith Davis,DEPT_007,Operations,COO,M4,PROJ_007,Salesforce Integration,Integration,Medium,2024,7,2024-07,2024,Q3,Headcount,0.6,USD,26406.2,26357.8,-48.4,Pending,2026-04-08 15:31:13
BUD00000173,EMP00026,bbryant026,Beverly Bryant,DEPT_002,Product Management,VP of Product,M4,PROJ_003,Mobile App Redesign,Product,Medium,2024,9,2024-09,2024,Q3,Headcount,0.92,USD,30336.62,33405.98,3069.36,Approved,2026-04-08 15:31:13
BUD00000174,EMP00105,kcollins105,Kyle Collins,DEPT_003,Sales,VP of Sales,M4,PROJ_001,Cloud Infrastructure Migration,Infrastructure,High,2024,3,2024-03,2024,Q1,Capital,0.76,USD,24444.51,25153.82,709.31,Approved,2026-04-08 15:31:13
BUD00000175,EMP00034,ngarcia034,Noah Garcia,DEPT_003,Sales,Senior Account Executive,L3,PROJ_003,Mobile App Redesign,Product,Medium,2024,8,2024-08,2024,Q3,Headcount,0.81,USD,8894.27,7716.25,-1178.02,Rejected,2026-04-08 15:31:13
BUD00000176,EMP00038,amorris038,Austin Morris,DEPT_002,Product Management,Senior Product Manager,L3,PROJ_003,Mobile App Redesign,Product,Medium,2024,1,2024-01,2024,Q1,Capital,0.73,USD,10028.8,11473.89,1445.09,Approved,2026-04-08 15:31:13
BUD00000177,EMP00031,callen031,Cynthia Allen,DEPT_010,Research & Development,VP of Research,M4,PROJ_014,Learning Management System,HR,Low,2024,8,2024-08,2024,Q3,Contractor,0.82,USD,46050.48,50251.63,4201.15,Rejected,2026-04-08 15:31:13
BUD00000178,EMP00014,vparker014,Virginia Parker,DEPT_003,Sales,Sales Manager,M1,PROJ_013,Supply Chain Optimization,Operations,High,2024,4,2024-04,2024,Q2,Capital,0.68,USD,7961.1,6809.39,-1151.71,Rejected,2026-04-08 15:31:13
BUD00000179,EMP00177,hgibson177,Hannah Gibson,DEPT_002,Product Management,Associate Product Manager,L1,PROJ_008,Global Expansion Strategy,Strategy,High,2024,3,2024-03,2024,Q1,Contractor,0.8,USD,8032.91,7083.09,-949.82,Pending,2026-04-08 15:31:13
BUD00000180,EMP00095,stucker095,Scott Tucker,DEPT_005,Human Resources,HR Business Partner,L2,PROJ_011,API Gateway Implementation,Infrastructure,High,2024,5,2024-05,2024,Q2,Capital,0.55,USD,5204.51,5758.08,553.57,Pending,2026-04-08 15:31:13
BUD00000181,EMP00062,ahall062,Amanda Hall,DEPT_008,Customer Success,Customer Success Manager,L2,PROJ_011,API Gateway Implementation,Infrastructure,High,2024,12,2024-12,2024,Q4,Operating,0.39,USD,575.59,620.0,44.41,Approved,2026-04-08 15:31:13
BUD00000182,EMP00116,sthompson116,Sharon Thompson,DEPT_009,Legal,General Counsel,M4,PROJ_004,Data Warehouse Modernization,Infrastructure,High,2024,4,2024-04,2024,Q2,Contractor,0.32,USD,21944.35,22756.95,812.6,Approved,2026-04-08 15:31:13
BUD00000183,EMP00076,agray076,Andrea Gray,DEPT_010,Research & Development,Principal Research Scientist,L4,PROJ_009,Employee Wellness Program,HR,Low,2024,2,2024-02,2024,Q1,Headcount,0.85,USD,21906.27,24859.6,2953.33,Pending,2026-04-08 15:31:13
BUD00000184,EMP00187,breyes187,Benjamin Reyes,DEPT_008,Customer Success,Customer Success Associate,L1,PROJ_012,Market Analysis Tool,Product,Medium,2024,5,2024-05,2024,Q2,Capital,0.57,USD,2383.88,2464.01,80.13,Rejected,2026-04-08 15:31:13
BUD00000185,EMP00166,bchavez166,Betty Chavez,DEPT_008,Customer Success,Customer Success Associate,L1,PROJ_015,Financial Reporting Automation,Finance,Medium,2024,7,2024-07,2024,Q3,Operating,0.6,USD,397.69,445.38,47.69,Approved,2026-04-08 15:31:13
BUD00000186,EMP00190,pstevens190,Paul Stevens,DEPT_005,Human Resources,CHRO,M4,PROJ_015,Financial Reporting Automation,Finance,Medium,2024,8,2024-08,2024,Q3,Capital,0.68,USD,20441.2,21410.84,969.64,Approved,2026-04-08 15:31:13
BUD00000187,EMP00127,ljimenez127,Linda Jimenez,DEPT_006,Finance,Finance Manager,L3,PROJ_015,Financial Reporting Automation,Finance,Medium,2024,3,2024-03,2024,Q1,Contractor,1.0,USD,19016.13,19522.88,506.75,Approved,2026-04-08 15:31:13
BUD00000188,EMP00168,zcoleman168,Zachary Coleman,DEPT_003,Sales,Regional Sales Director,M2,PROJ_002,AI Platform Development,Product,High,2024,12,2024-12,2024,Q4,Capital,0.87,USD,20716.8,21193.96,477.16,Approved,2026-04-08 15:31:13
BUD00000189,EMP00066,jhill066,Jesse Hill,DEPT_003,Sales,Account Executive,L2,PROJ_010,DevOps Automation,Infrastructure,Medium,2024,6,2024-06,2024,Q2,Overtime,0.61,USD,1787.27,1981.41,194.14,Approved,2026-04-08 15:31:13
BUD00000190,EMP00162,awebb162,Ashley Webb,DEPT_002,Product Management,Senior Product Manager,L3,PROJ_006,Security Compliance 2024,Compliance,High,2024,7,2024-07,2024,Q3,Contractor,0.26,USD,5317.29,5309.58,-7.71,Pending,2026-04-08 15:31:13
BUD00000191,EMP00004,gmorris004,George Morris,DEPT_001,Engineering,Director of Engineering,M3,PROJ_011,API Gateway Implementation,Infrastructure,High,2024,9,2024-09,2024,Q3,Capital,0.51,USD,17461.97,16162.55,-1299.42,Approved,2026-04-08 15:31:13
BUD00000192,EMP00161,bkelly161,Brandon Kelly,DEPT_010,Research & Development,Research Scientist,L2,PROJ_003,Mobile App Redesign,Product,Medium,2024,5,2024-05,2024,Q2,Operating,0.95,USD,1889.74,1729.91,-159.83,Pending,2026-04-08 15:31:13
BUD00000193,EMP00079,ckennedy079,Cynthia Kennedy,DEPT_004,Marketing,Director of Marketing,M3,PROJ_002,AI Platform Development,Product,High,2024,5,2024-05,2024,Q2,Headcount,0.46,USD,9869.3,10863.2,993.9,Pending,2026-04-08 15:31:13
BUD00000194,EMP00123,creed123,Carl Reed,DEPT_005,Human Resources,Senior HR Business Partner,L3,PROJ_013,Supply Chain Optimization,Operations,High,2024,2,2024-02,2024,Q1,Operating,0.57,USD,1015.92,1064.7,48.78,Approved,2026-04-08 15:31:13
BUD00000195,EMP00128,lhughes128,Lisa Hughes,DEPT_002,Product Management,Director of Product,M3,PROJ_009,Employee Wellness Program,HR,Low,2024,11,2024-11,2024,Q4,Overtime,0.9,USD,6556.55,7120.78,564.23,Rejected,2026-04-08 15:31:13
BUD00000196,EMP00058,jparker058,Joyce Parker,DEPT_007,Operations,COO,M4,PROJ_010,DevOps Automation,Infrastructure,Medium,2024,11,2024-11,2024,Q4,Contractor,0.9,USD,60016.62,65774.09,5757.47,Approved,2026-04-08 15:31:13
BUD00000197,EMP00182,vroberts182,Virginia Roberts,DEPT_010,Research & Development,Senior Research Scientist,L3,PROJ_014,Learning Management System,HR,Low,2024,8,2024-08,2024,Q3,Capital,0.98,USD,21712.31,20202.27,-1510.04,Approved,2026-04-08 15:31:13
BUD00000198,EMP00017,vmiller017,Victoria Miller,DEPT_008,Customer Success,Customer Success Associate,L1,PROJ_002,AI Platform Development,Product,High,2024,7,2024-07,2024,Q3,Capital,0.93,USD,4037.44,4455.64,418.2,Rejected,2026-04-08 15:31:13
BUD00000199,EMP00063,dbrown063,Diane Brown,DEPT_003,Sales,Account Executive,L2,PROJ_008,Global Expansion Strategy,Strategy,High,2024,1,2024-01,2024,Q1,Contractor,0.53,USD,7483.86,6412.61,-1071.25,Pending,2026-04-08 15:31:13
BUD00000200,EMP00082,mhenderson082,Madison Henderson,DEPT_008,Customer Success,Director of Customer Success,M3,PROJ_009,Employee Wellness Program,HR,Low,2024,1,2024-01,2024,Q1,Headcount,0.47,USD,7564.34,8598.95,1034.61,Approved,2026-04-08 15:31:13
BUD00000201,EMP00025,bkelly025,Brittany Kelly,DEPT_007,Operations,Operations Manager,L3,PROJ_012,Market Analysis Tool,Product,Medium,2024,5,2024-05,2024,Q2,Headcount,0.83,USD,7607.02,6546.0,-1061.02,Approved,2026-04-08 15:31:13
BUD00000202,EMP00091,jsanders091,Joshua Sanders,DEPT_008,Customer Success,Senior Customer Success Manager,L3,PROJ_006,Security Compliance 2024,Compliance,High,2024,6,2024-06,2024,Q2,Capital,0.67,USD,7412.6,6698.06,-714.54,Approved,2026-04-08 15:31:13
BUD00000203,EMP00073,mmorales073,Marilyn Morales,DEPT_003,Sales,Sales Manager,M1,PROJ_003,Mobile App Redesign,Product,Medium,2024,1,2024-01,2024,Q1,Contractor,0.57,USD,13399.77,12237.0,-1162.77,Rejected,2026-04-08 15:31:13
BUD00000204,EMP00143,emurphy143,Edward Murphy,DEPT_007,Operations,Operations Manager,L3,PROJ_008,Global Expansion Strategy,Strategy,High,2024,6,2024-06,2024,Q2,Capital,0.72,USD,6559.92,6649.38,89.46,Pending,2026-04-08 15:31:13
BUD00000205,EMP00128,lhughes128,Lisa Hughes,DEPT_002,Product Management,Director of Product,M3,PROJ_005,Customer Portal Enhancement,Product,Medium,2024,11,2024-11,2024,Q4,Headcount,0.93,USD,22583.66,21558.21,-1025.45,Pending,2026-04-08 15:31:13
BUD00000206,EMP00012,dwebb012,Douglas Webb,DEPT_006,Finance,CFO,M4,PROJ_011,API Gateway Implementation,Infrastructure,High,2024,6,2024-06,2024,Q2,Operating,0.98,USD,6095.93,5244.4,-851.53,Approved,2026-04-08 15:31:13
BUD00000207,EMP00161,bkelly161,Brandon Kelly,DEPT_010,Research & Development,Research Scientist,L2,PROJ_014,Learning Management System,HR,Low,2024,2,2024-02,2024,Q1,Operating,0.91,USD,1810.17,1692.28,-117.89,Approved,2026-04-08 15:31:13
BUD00000208,EMP00099,dparker099,David Parker,DEPT_002,Product Management,Product Manager,L2,PROJ_006,Security Compliance 2024,Compliance,High,2024,1,2024-01,2024,Q1,Operating,0.51,USD,717.58,821.47,103.89,Pending,2026-04-08 15:31:13
BUD00000209,EMP00123,creed123,Carl Reed,DEPT_005,Human Resources,Senior HR Business Partner,L3,PROJ_010,DevOps Automation,Infrastructure,Medium,2024,5,2024-05,2024,Q2,Contractor,0.77,USD,13723.8,15076.08,1352.28,Approved,2026-04-08 15:31:13
BUD00000210,EMP00173,jscott173,Julia Scott,DEPT_009,Legal,Senior Legal Counsel,L3,PROJ_002,AI Platform Development,Product,High,2024,2,2024-02,2024,Q1,Capital,0.33,USD,6058.58,5654.1,-404.48,Approved,2026-04-08 15:31:13
BUD00000211,EMP00130,jyoung130,Jennifer Young,DEPT_008,Customer Success,Director of Customer Success,M3,PROJ_010,DevOps Automation,Infrastructure,Medium,2024,1,2024-01,2024,Q1,Capital,0.49,USD,9712.94,8578.95,-1133.99,Pending,2026-04-08 15:31:13
BUD00000212,EMP00129,jellis129,Jeremy Ellis,DEPT_009,Legal,General Counsel,M4,PROJ_015,Financial Reporting Automation,Finance,Medium,2024,5,2024-05,2024,Q2,Contractor,0.4,USD,18487.1,20327.61,1840.51,Rejected,2026-04-08 15:31:13
BUD00000213,EMP00005,mreynolds005,Megan Reynolds,DEPT_008,Customer Success,Customer Success Associate,L1,PROJ_009,Employee Wellness Program,HR,Low,2024,12,2024-12,2024,Q4,Contractor,0.63,USD,4488.75,4341.53,-147.22,Pending,2026-04-08 15:31:13
BUD00000214,EMP00147,awest147,Amanda West,DEPT_001,Engineering,Principal Engineer,L5,PROJ_014,Learning Management System,HR,Low,2024,2,2024-02,2024,Q1,Capital,0.44,USD,11238.85,12283.05,1044.2,Approved,2026-04-08 15:31:13
BUD00000215,EMP00130,jyoung130,Jennifer Young,DEPT_008,Customer Success,Director of Customer Success,M3,PROJ_008,Global Expansion Strategy,Strategy,High,2024,12,2024-12,2024,Q4,Contractor,0.39,USD,11596.07,12967.91,1371.84,Pending,2026-04-08 15:31:13
BUD00000216,EMP00035,gmitchell035,Gary Mitchell,DEPT_005,Human Resources,CHRO,M4,PROJ_008,Global Expansion Strategy,Strategy,High,2024,9,2024-09,2024,Q3,Operating,0.72,USD,3623.18,3310.9,-312.28,Pending,2026-04-08 15:31:13
BUD00000217,EMP00026,bbryant026,Beverly Bryant,DEPT_002,Product Management,VP of Product,M4,PROJ_005,Customer Portal Enhancement,Product,Medium,2024,9,2024-09,2024,Q3,Operating,0.46,USD,2275.25,2255.73,-19.52,Pending,2026-04-08 15:31:13
BUD00000218,EMP00130,jyoung130,Jennifer Young,DEPT_008,Customer Success,Director of Customer Success,M3,PROJ_001,Cloud Infrastructure Migration,Infrastructure,High,2024,1,2024-01,2024,Q1,Overtime,0.34,USD,2021.88,2048.97,27.09,Approved,2026-04-08 15:31:13
BUD00000219,EMP00014,vparker014,Virginia Parker,DEPT_003,Sales,Sales Manager,M1,PROJ_009,Employee Wellness Program,HR,Low,2024,8,2024-08,2024,Q3,Headcount,0.26,USD,3043.95,3350.01,306.06,Pending,2026-04-08 15:31:13
BUD00000220,EMP00159,lbell159,Lauren Bell,DEPT_001,Engineering,Engineering Manager,M1,PROJ_003,Mobile App Redesign,Product,Medium,2024,6,2024-06,2024,Q2,Headcount,0.34,USD,5735.15,6439.99,704.84,Approved,2026-04-08 15:31:13
BUD00000221,EMP00097,nroberts097,Nathan Roberts,DEPT_008,Customer Success,Customer Success Manager,L2,PROJ_001,Cloud Infrastructure Migration,Infrastructure,High,2024,2,2024-02,2024,Q1,Operating,0.32,USD,413.49,377.17,-36.32,Rejected,2026-04-08 15:31:13
BUD00000222,EMP00182,vroberts182,Virginia Roberts,DEPT_010,Research & Development,Senior Research Scientist,L3,PROJ_004,Data Warehouse Modernization,Infrastructure,High,2024,8,2024-08,2024,Q3,Operating,0.72,USD,2392.78,2248.76,-144.02,Rejected,2026-04-08 15:31:13
BUD00000223,EMP00196,kadams196,Kyle Adams,DEPT_004,Marketing,Marketing Manager,L2,PROJ_004,Data Warehouse Modernization,Infrastructure,High,2024,12,2024-12,2024,Q4,Contractor,0.52,USD,7705.76,7183.05,-522.71,Approved,2026-04-08 15:31:13
BUD00000224,EMP00019,ccampbell019,Carol Campbell,DEPT_008,Customer Success,Customer Success Manager,L2,PROJ_006,Security Compliance 2024,Compliance,High,2024,5,2024-05,2024,Q2,Operating,0.91,USD,1117.91,1259.36,141.45,Pending,2026-04-08 15:31:13
BUD00000225,EMP00054,rgonzalez054,Rose Gonzalez,DEPT_003,Sales,Regional Sales Director,M2,PROJ_001,Cloud Infrastructure Migration,Infrastructure,High,2024,3,2024-03,2024,Q1,Contractor,0.59,USD,17481.26,15967.64,-1513.62,Approved,2026-04-08 15:31:13
BUD00000226,EMP00143,emurphy143,Edward Murphy,DEPT_007,Operations,Operations Manager,L3,PROJ_002,AI Platform Development,Product,High,2024,5,2024-05,2024,Q2,Overtime,0.49,USD,1339.32,1191.1,-148.22,Pending,2026-04-08 15:31:13
BUD00000227,EMP00030,jalvarez030,Judith Alvarez,DEPT_001,Engineering,Senior Engineering Manager,M2,PROJ_009,Employee Wellness Program,HR,Low,2024,9,2024-09,2024,Q3,Headcount,0.94,USD,22595.01,25565.01,2970.0,Rejected,2026-04-08 15:31:13
BUD00000228,EMP00117,jthomas117,Julia Thomas,DEPT_006,Finance,Director of Finance,M3,PROJ_003,Mobile App Redesign,Product,Medium,2024,3,2024-03,2024,Q1,Overtime,0.67,USD,4039.76,3931.28,-108.48,Rejected,2026-04-08 15:31:13
BUD00000229,EMP00018,bnelson018,Brandon Nelson,DEPT_003,Sales,Senior Account Executive,L3,PROJ_002,AI Platform Development,Product,High,2024,7,2024-07,2024,Q3,Capital,0.91,USD,12012.08,13344.24,1332.16,Pending,2026-04-08 15:31:13
BUD00000230,EMP00010,tmartinez010,Timothy Martinez,DEPT_004,Marketing,CMO,M4,PROJ_001,Cloud Infrastructure Migration,Infrastructure,High,2024,5,2024-05,2024,Q2,Operating,0.33,USD,2030.47,2090.2,59.73,Approved,2026-04-08 15:31:13
BUD00000231,EMP00079,ckennedy079,Cynthia Kennedy,DEPT_004,Marketing,Director of Marketing,M3,PROJ_011,API Gateway Implementation,Infrastructure,High,2024,5,2024-05,2024,Q2,Capital,0.98,USD,21025.9,19105.49,-1920.41,Approved,2026-04-08 15:31:13
BUD00000232,EMP00146,rross146,Roy Ross,DEPT_001,Engineering,Director of Engineering,M3,PROJ_009,Employee Wellness Program,HR,Low,2024,12,2024-12,2024,Q4,Headcount,0.38,USD,13777.18,12990.14,-787.04,Approved,2026-04-08 15:31:13
BUD00000233,EMP00161,bkelly161,Brandon Kelly,DEPT_010,Research & Development,Research Scientist,L2,PROJ_002,AI Platform Development,Product,High,2024,9,2024-09,2024,Q3,Overtime,0.85,USD,3381.64,3526.61,144.97,Pending,2026-04-08 15:31:13
BUD00000234,EMP00105,kcollins105,Kyle Collins,DEPT_003,Sales,VP of Sales,M4,PROJ_007,Salesforce Integration,Integration,Medium,2024,10,2024-10,2024,Q4,Headcount,0.71,USD,22836.32,20552.09,-2284.23,Approved,2026-04-08 15:31:13
BUD00000235,EMP00069,ksimmons069,Kyle Simmons,DEPT_003,Sales,Sales Manager,M1,PROJ_008,Global Expansion Strategy,Strategy,High,2024,12,2024-12,2024,Q4,Operating,0.82,USD,1507.39,1714.29,206.9,Approved,2026-04-08 15:31:13
BUD00000236,EMP00104,jhernandez104,Jonathan Hernandez,DEPT_004,Marketing,Director of Marketing,M3,PROJ_006,Security Compliance 2024,Compliance,High,2024,4,2024-04,2024,Q2,Contractor,0.28,USD,7053.34,6591.1,-462.24,Rejected,2026-04-08 15:31:13
BUD00000237,EMP00045,treynolds045,Tiffany Reynolds,DEPT_004,Marketing,Director of Marketing,M3,PROJ_014,Learning Management System,HR,Low,2024,9,2024-09,2024,Q3,Overtime,0.8,USD,4854.54,4571.46,-283.08,Approved,2026-04-08 15:31:13
BUD00000238,EMP00133,jjordan133,Jerry Jordan,DEPT_001,Engineering,Engineering Manager,M1,PROJ_010,DevOps Automation,Infrastructure,Medium,2024,1,2024-01,2024,Q1,Overtime,0.35,USD,1954.66,1756.17,-198.49,Approved,2026-04-08 15:31:13
BUD00000239,EMP00004,gmorris004,George Morris,DEPT_001,Engineering,Director of Engineering,M3,PROJ_002,AI Platform Development,Product,High,2024,8,2024-08,2024,Q3,Capital,0.6,USD,20543.5,19529.96,-1013.54,Approved,2026-04-08 15:31:13
BUD00000240,EMP00074,smurphy074,Stephen Murphy,DEPT_003,Sales,Sales Development Representative,L1,PROJ_006,Security Compliance 2024,Compliance,High,2024,5,2024-05,2024,Q2,Capital,0.28,USD,1188.23,1352.9,164.67,Approved,2026-04-08 15:31:13
BUD00000241,EMP00045,treynolds045,Tiffany Reynolds,DEPT_004,Marketing,Director of Marketing,M3,PROJ_003,Mobile App Redesign,Product,Medium,2024,9,2024-09,2024,Q3,Contractor,0.41,USD,12439.76,13681.01,1241.25,Rejected,2026-04-08 15:31:13
BUD00000242,EMP00058,jparker058,Joyce Parker,DEPT_007,Operations,COO,M4,PROJ_008,Global Expansion Strategy,Strategy,High,2024,4,2024-04,2024,Q2,Headcount,0.76,USD,33787.13,29976.07,-3811.06,Approved,2026-04-08 15:31:13
BUD00000243,EMP00050,kmorris050,Karen Morris,DEPT_008,Customer Success,Director of Customer Success,M3,PROJ_014,Learning Management System,HR,Low,2024,10,2024-10,2024,Q4,Headcount,0.46,USD,8992.19,10324.16,1331.97,Approved,2026-04-08 15:31:13
BUD00000244,EMP00088,jgarcia088,Joseph Garcia,DEPT_003,Sales,Sales Development Representative,L1,PROJ_013,Supply Chain Optimization,Operations,High,2024,8,2024-08,2024,Q3,Overtime,0.86,USD,1442.35,1586.44,144.09,Pending,2026-04-08 15:31:13
BUD00000245,EMP00034,ngarcia034,Noah Garcia,DEPT_003,Sales,Senior Account Executive,L3,PROJ_015,Financial Reporting Automation,Finance,Medium,2024,1,2024-01,2024,Q1,Contractor,0.41,USD,6753.06,6404.5,-348.56,Approved,2026-04-08 15:31:13
BUD00000246,EMP00047,banderson047,Billy Anderson,DEPT_001,Engineering,Software Engineer II,L2,PROJ_009,Employee Wellness Program,HR,Low,2024,3,2024-03,2024,Q1,Headcount,0.9,USD,10609.05,10038.35,-570.7,Approved,2026-04-08 15:31:13
BUD00000247,EMP00104,jhernandez104,Jonathan Hernandez,DEPT_004,Marketing,Director of Marketing,M3,PROJ_011,API Gateway Implementation,Infrastructure,High,2024,10,2024-10,2024,Q4,Overtime,0.96,USD,4836.58,4144.11,-692.47,Approved,2026-04-08 15:31:13
BUD00000248,EMP00142,lwashington142,Larry Washington,DEPT_005,Human Resources,Director of HR,M3,PROJ_013,Supply Chain Optimization,Operations,High,2024,8,2024-08,2024,Q3,Overtime,0.57,USD,3770.34,4112.64,342.3,Approved,2026-04-08 15:31:13
BUD00000249,EMP00005,mreynolds005,Megan Reynolds,DEPT_008,Customer Success,Customer Success Associate,L1,PROJ_001,Cloud Infrastructure Migration,Infrastructure,High,2024,10,2024-10,2024,Q4,Contractor,0.3,USD,2137.5,2022.24,-115.26,Approved,2026-04-08 15:31:13
BUD00000250,EMP00172,hcastro172,Harold Castro,DEPT_003,Sales,Regional Sales Director,M2,PROJ_011,API Gateway Implementation,Infrastructure,High,2024,6,2024-06,2024,Q2,Capital,0.72,USD,14540.82,15484.05,943.23,Pending,2026-04-08 15:31:13
BUD00000251,EMP00147,awest147,Amanda West,DEPT_001,Engineering,Principal Engineer,L5,PROJ_014,Learning Management System,HR,Low,2024,3,2024-03,2024,Q1,Contractor,0.72,USD,27586.26,25395.34,-2190.92,Approved,2026-04-08 15:31:13
BUD00000252,EMP00181,tmorales181,Timothy Morales,DEPT_003,Sales,Regional Sales Director,M2,PROJ_011,API Gateway Implementation,Infrastructure,High,2024,11,2024-11,2024,Q4,Headcount,0.94,USD,17982.28,18229.91,247.63,Rejected,2026-04-08 15:31:13
BUD00000253,EMP00046,sowens046,Samuel Owens,DEPT_008,Customer Success,Director of Customer Success,M3,PROJ_001,Cloud Infrastructure Migration,Infrastructure,High,2024,2,2024-02,2024,Q1,Contractor,0.88,USD,27094.43,30110.47,3016.04,Rejected,2026-04-08 15:31:13
BUD00000254,EMP00029,hramirez029,Hannah Ramirez,DEPT_001,Engineering,Principal Engineer,L5,PROJ_011,API Gateway Implementation,Infrastructure,High,2024,4,2024-04,2024,Q2,Operating,0.53,USD,2255.6,1934.23,-321.37,Rejected,2026-04-08 15:31:13
BUD00000255,EMP00085,jcrawford085,Jordan Crawford,DEPT_003,Sales,Account Executive,L2,PROJ_006,Security Compliance 2024,Compliance,High,2024,3,2024-03,2024,Q1,Contractor,0.41,USD,4154.89,3595.44,-559.45,Approved,2026-04-08 15:31:13
BUD00000256,EMP00162,awebb162,Ashley Webb,DEPT_002,Product Management,Senior Product Manager,L3,PROJ_005,Customer Portal Enhancement,Product,Medium,2024,4,2024-04,2024,Q2,Operating,0.53,USD,1083.91,1173.37,89.46,Approved,2026-04-08 15:31:13
BUD00000257,EMP00016,ecooper016,Edward Cooper,DEPT_008,Customer Success,Customer Success Associate,L1,PROJ_004,Data Warehouse Modernization,Infrastructure,High,2024,4,2024-04,2024,Q2,Headcount,0.44,USD,2180.31,1944.17,-236.14,Pending,2026-04-08 15:31:13
BUD00000258,EMP00094,mramos094,Madison Ramos,DEPT_002,Product Management,Director of Product,M3,PROJ_007,Salesforce Integration,Integration,Medium,2024,5,2024-05,2024,Q2,Headcount,0.66,USD,19205.62,19971.82,766.2,Approved,2026-04-08 15:31:13
BUD00000259,EMP00089,rcarter089,Roy Carter,DEPT_004,Marketing,Marketing Specialist,L1,PROJ_009,Employee Wellness Program,HR,Low,2024,6,2024-06,2024,Q2,Capital,0.5,USD,3116.21,2912.34,-203.87,Rejected,2026-04-08 15:31:13
BUD00000260,EMP00150,jfoster150,James Foster,DEPT_002,Product Management,Director of Product,M3,PROJ_008,Global Expansion Strategy,Strategy,High,2024,10,2024-10,2024,Q4,Headcount,0.7,USD,22568.76,23280.34,711.58,Approved,2026-04-08 15:31:13
BUD00000261,EMP00090,jclark090,Joan Clark,DEPT_009,Legal,Legal Counsel,L2,PROJ_006,Security Compliance 2024,Compliance,High,2024,2,2024-02,2024,Q1,Headcount,0.49,USD,6789.52,6934.91,145.39,Approved,2026-04-08 15:31:13
BUD00000262,EMP00054,rgonzalez054,Rose Gonzalez,DEPT_003,Sales,Regional Sales Director,M2,PROJ_013,Supply Chain Optimization,Operations,High,2024,2,2024-02,2024,Q1,Overtime,0.28,USD,1659.24,1790.0,130.76,Approved,2026-04-08 15:31:13
BUD00000263,EMP00189,cnguyen189,Catherine Nguyen,DEPT_001,Engineering,Senior Software Engineer,L3,PROJ_001,Cloud Infrastructure Migration,Infrastructure,High,2024,2,2024-02,2024,Q1,Overtime,0.79,USD,3628.23,4011.54,383.31,Approved,2026-04-08 15:31:13
BUD00000264,EMP00013,jkim013,Joseph Kim,DEPT_005,Human Resources,CHRO,M4,PROJ_004,Data Warehouse Modernization,Infrastructure,High,2024,7,2024-07,2024,Q3,Capital,0.69,USD,21096.52,23359.96,2263.44,Approved,2026-04-08 15:31:13
BUD00000265,EMP00152,dmiller152,Dorothy Miller,DEPT_005,Human Resources,CHRO,M4,PROJ_003,Mobile App Redesign,Product,Medium,2024,3,2024-03,2024,Q1,Capital,0.48,USD,19316.92,21575.46,2258.54,Rejected,2026-04-08 15:31:13
BUD00000266,EMP00050,kmorris050,Karen Morris,DEPT_008,Customer Success,Director of Customer Success,M3,PROJ_015,Financial Reporting Automation,Finance,Medium,2024,11,2024-11,2024,Q4,Contractor,0.27,USD,7917.05,7873.52,-43.53,Approved,2026-04-08 15:31:13
BUD00000267,EMP00003,swalker003,Sean Walker,DEPT_003,Sales,VP of Sales,M4,PROJ_004,Data Warehouse Modernization,Infrastructure,High,2024,5,2024-05,2024,Q2,Overtime,0.3,USD,2990.67,3355.79,365.12,Approved,2026-04-08 15:31:13
BUD00000268,EMP00060,ccook060,Catherine Cook,DEPT_007,Operations,Operations Manager,L3,PROJ_001,Cloud Infrastructure Migration,Infrastructure,High,2024,9,2024-09,2024,Q3,Capital,0.28,USD,2382.59,2402.58,19.99,Approved,2026-04-08 15:31:13
BUD00000269,EMP00145,dclark145,Diane Clark,DEPT_002,Product Management,Senior Product Manager,L3,PROJ_001,Cloud Infrastructure Migration,Infrastructure,High,2024,2,2024-02,2024,Q1,Overtime,0.92,USD,4256.86,4316.74,59.88,Rejected,2026-04-08 15:31:13
BUD00000270,EMP00191,apatterson191,Amber Patterson,DEPT_001,Engineering,Software Engineer II,L2,PROJ_001,Cloud Infrastructure Migration,Infrastructure,High,2024,10,2024-10,2024,Q4,Contractor,0.43,USD,7841.97,7635.04,-206.93,Approved,2026-04-08 15:31:13
BUD00000271,EMP00030,jalvarez030,Judith Alvarez,DEPT_001,Engineering,Senior Engineering Manager,M2,PROJ_003,Mobile App Redesign,Product,Medium,2024,8,2024-08,2024,Q3,Headcount,0.87,USD,20912.41,18467.11,-2445.3,Approved,2026-04-08 15:31:13
BUD00000272,EMP00126,pperez126,Paul Perez,DEPT_001,Engineering,Software Engineer II,L2,PROJ_003,Mobile App Redesign,Product,Medium,2024,1,2024-01,2024,Q1,Headcount,0.84,USD,9022.09,9540.92,518.83,Pending,2026-04-08 15:31:13
BUD00000273,EMP00134,clee134,Charles Lee,DEPT_010,Research & Development,VP of Research,M4,PROJ_009,Employee Wellness Program,HR,Low,2024,7,2024-07,2024,Q3,Operating,0.81,USD,5317.62,5226.91,-90.71,Rejected,2026-04-08 15:31:13
BUD00000274,EMP00100,rfreeman100,Ryan Freeman,DEPT_008,Customer Success,Customer Success Associate,L1,PROJ_006,Security Compliance 2024,Compliance,High,2024,7,2024-07,2024,Q3,Operating,0.41,USD,294.77,252.92,-41.85,Approved,2026-04-08 15:31:13
BUD00000275,EMP00080,staylor080,Samantha Taylor,DEPT_010,Research & Development,Principal Research Scientist,L4,PROJ_004,Data Warehouse Modernization,Infrastructure,High,2024,12,2024-12,2024,Q4,Overtime,0.62,USD,5019.37,5655.55,636.18,Approved,2026-04-08 15:31:13
BUD00000276,EMP00111,lmedina111,Logan Medina,DEPT_005,Human Resources,HR Business Partner,L2,PROJ_010,DevOps Automation,Infrastructure,Medium,2024,5,2024-05,2024,Q2,Capital,0.33,USD,3024.75,2822.93,-201.82,Approved,2026-04-08 15:31:13
BUD00000277,EMP00101,aflores101,Amy Flores,DEPT_002,Product Management,Senior Product Manager,L3,PROJ_004,Data Warehouse Modernization,Infrastructure,High,2024,6,2024-06,2024,Q2,Capital,0.46,USD,6998.86,7052.22,53.36,Approved,2026-04-08 15:31:13
BUD00000278,EMP00149,ajames149,Aaron James,DEPT_004,Marketing,Director of Marketing,M3,PROJ_014,Learning Management System,HR,Low,2024,6,2024-06,2024,Q2,Operating,0.97,USD,3355.5,3838.7,483.2,Approved,2026-04-08 15:31:13
BUD00000279,EMP00111,lmedina111,Logan Medina,DEPT_005,Human Resources,HR Business Partner,L2,PROJ_009,Employee Wellness Program,HR,Low,2024,12,2024-12,2024,Q4,Contractor,0.79,USD,10861.6,10007.0,-854.6,Pending,2026-04-08 15:31:13
BUD00000280,EMP00192,droberts192,Debra Roberts,DEPT_004,Marketing,Marketing Manager,L2,PROJ_001,Cloud Infrastructure Migration,Infrastructure,High,2024,8,2024-08,2024,Q3,Contractor,0.93,USD,11506.31,10499.79,-1006.52,Approved,2026-04-08 15:31:13
BUD00000281,EMP00176,tprice176,Tiffany Price,DEPT_003,Sales,Regional Sales Director,M2,PROJ_005,Customer Portal Enhancement,Product,Medium,2024,10,2024-10,2024,Q4,Operating,0.93,USD,3399.96,3734.89,334.93,Pending,2026-04-08 15:31:13
BUD00000282,EMP00027,ncooper027,Nicole Cooper,DEPT_004,Marketing,CMO,M4,PROJ_001,Cloud Infrastructure Migration,Infrastructure,High,2024,3,2024-03,2024,Q1,Capital,0.31,USD,8028.82,8255.95,227.13,Rejected,2026-04-08 15:31:13
BUD00000283,EMP00145,dclark145,Diane Clark,DEPT_002,Product Management,Senior Product Manager,L3,PROJ_007,Salesforce Integration,Integration,Medium,2024,4,2024-04,2024,Q2,Capital,0.34,USD,5243.96,5726.51,482.55,Approved,2026-04-08 15:31:13
BUD00000284,EMP00096,othompson096,Olivia Thompson,DEPT_005,Human Resources,HR Coordinator,L1,PROJ_013,Supply Chain Optimization,Operations,High,2024,1,2024-01,2024,Q1,Operating,0.92,USD,616.5,533.21,-83.29,Approved,2026-04-08 15:31:13
BUD00000285,EMP00045,treynolds045,Tiffany Reynolds,DEPT_004,Marketing,Director of Marketing,M3,PROJ_006,Security Compliance 2024,Compliance,High,2024,8,2024-08,2024,Q3,Operating,0.31,USD,940.57,1036.47,95.9,Pending,2026-04-08 15:31:13
BUD00000286,EMP00054,rgonzalez054,Rose Gonzalez,DEPT_003,Sales,Regional Sales Director,M2,PROJ_009,Employee Wellness Program,HR,Low,2024,9,2024-09,2024,Q3,Headcount,0.92,USD,18172.61,20509.1,2336.49,Approved,2026-04-08 15:31:13
BUD00000287,EMP00016,ecooper016,Edward Cooper,DEPT_008,Customer Success,Customer Success Associate,L1,PROJ_008,Global Expansion Strategy,Strategy,High,2024,9,2024-09,2024,Q3,Contractor,0.88,USD,6540.93,6536.06,-4.87,Rejected,2026-04-08 15:31:13
BUD00000288,EMP00106,bmorgan106,Brian Morgan,DEPT_006,Finance,Financial Analyst,L1,PROJ_005,Customer Portal Enhancement,Product,Medium,2024,3,2024-03,2024,Q1,Headcount,0.91,USD,5221.35,4625.34,-596.01,Approved,2026-04-08 15:31:13
BUD00000289,EMP00091,jsanders091,Joshua Sanders,DEPT_008,Customer Success,Senior Customer Success Manager,L3,PROJ_011,API Gateway Implementation,Infrastructure,High,2024,9,2024-09,2024,Q3,Operating,0.75,USD,1244.65,1247.62,2.97,Approved,2026-04-08 15:31:13
BUD00000290,EMP00019,ccampbell019,Carol Campbell,DEPT_008,Customer Success,Customer Success Manager,L2,PROJ_005,Customer Portal Enhancement,Product,Medium,2024,2,2024-02,2024,Q1,Contractor,0.95,USD,11670.51,12023.69,353.18,Approved,2026-04-08 15:31:13
BUD00000291,EMP00140,mramirez140,Mark Ramirez,DEPT_007,Operations,COO,M4,PROJ_006,Security Compliance 2024,Compliance,High,2024,4,2024-04,2024,Q2,Capital,0.41,USD,14520.97,16334.64,1813.67,Rejected,2026-04-08 15:31:13
BUD00000292,EMP00031,callen031,Cynthia Allen,DEPT_010,Research & Development,VP of Research,M4,PROJ_009,Employee Wellness Program,HR,Low,2024,8,2024-08,2024,Q3,Contractor,0.82,USD,46050.48,52115.27,6064.79,Rejected,2026-04-08 15:31:13
BUD00000293,EMP00037,jbailey037,Jason Bailey,DEPT_007,Operations,COO,M4,PROJ_014,Learning Management System,HR,Low,2024,5,2024-05,2024,Q2,Headcount,0.32,USD,15761.76,15384.25,-377.51,Approved,2026-04-08 15:31:13
BUD00000294,EMP00179,dherrera179,Donna Herrera,DEPT_002,Product Management,Director of Product,M3,PROJ_001,Cloud Infrastructure Migration,Infrastructure,High,2024,7,2024-07,2024,Q3,Headcount,0.85,USD,21069.59,23684.43,2614.84,Pending,2026-04-08 15:31:13
BUD00000295,EMP00036,award036,Amy Ward,DEPT_003,Sales,Account Executive,L2,PROJ_001,Cloud Infrastructure Migration,Infrastructure,High,2024,3,2024-03,2024,Q1,Headcount,0.27,USD,2621.84,2621.23,-0.61,Approved,2026-04-08 15:31:13
BUD00000296,EMP00192,droberts192,Debra Roberts,DEPT_004,Marketing,Marketing Manager,L2,PROJ_008,Global Expansion Strategy,Strategy,High,2024,11,2024-11,2024,Q4,Overtime,0.3,USD,742.34,738.37,-3.97,Approved,2026-04-08 15:31:13
BUD00000297,EMP00160,brichardson160,Benjamin Richardson,DEPT_005,Human Resources,HR Business Partner,L2,PROJ_011,API Gateway Implementation,Infrastructure,High,2024,11,2024-11,2024,Q4,Contractor,0.92,USD,12794.55,12340.18,-454.37,Rejected,2026-04-08 15:31:13
BUD00000298,EMP00037,jbailey037,Jason Bailey,DEPT_007,Operations,COO,M4,PROJ_008,Global Expansion Strategy,Strategy,High,2024,12,2024-12,2024,Q4,Capital,0.69,USD,33986.29,33016.37,-969.92,Pending,2026-04-08 15:31:13
BUD00000299,EMP00102,swest102,Sophia West,DEPT_010,Research & Development,Principal Research Scientist,L4,PROJ_010,DevOps Automation,Infrastructure,Medium,2024,2,2024-02,2024,Q1,Overtime,0.59,USD,4847.09,4195.16,-651.93,Pending,2026-04-08 15:31:13
BUD00000300,EMP00059,mhernandez059,Melissa Hernandez,DEPT_005,Human Resources,CHRO,M4,PROJ_009,Employee Wellness Program,HR,Low,2024,6,2024-06,2024,Q2,Contractor,0.99,USD,57980.34,64973.56,6993.22,Approved,2026-04-08 15:31:13
BUD00000301,EMP00043,lwatson043,Lisa Watson,DEPT_006,Finance,Senior Financial Analyst,L2,PROJ_010,DevOps Automation,Infrastructure,Medium,2024,9,2024-09,2024,Q3,Operating,0.53,USD,835.74,765.29,-70.45,Pending,2026-04-08 15:31:13
BUD00000302,EMP00018,bnelson018,Brandon Nelson,DEPT_003,Sales,Senior Account Executive,L3,PROJ_009,Employee Wellness Program,HR,Low,2024,2,2024-02,2024,Q1,Contractor,0.8,USD,15840.1,13633.24,-2206.86,Pending,2026-04-08 15:31:13
BUD00000303,EMP00158,ncooper158,Natalie Cooper,DEPT_008,Customer Success,Customer Success Manager,L2,PROJ_001,Cloud Infrastructure Migration,Infrastructure,High,2024,1,2024-01,2024,Q1,Headcount,0.31,USD,2235.54,2557.84,322.3,Approved,2026-04-08 15:31:13
BUD00000304,EMP00119,bgonzales119,Bryan Gonzales,DEPT_010,Research & Development,VP of Research,M4,PROJ_003,Mobile App Redesign,Product,Medium,2024,5,2024-05,2024,Q2,Overtime,0.51,USD,4512.0,5116.79,604.79,Approved,2026-04-08 15:31:13
BUD00000305,EMP00067,scastro067,Samantha Castro,DEPT_008,Customer Success,Senior Customer Success Manager,L3,PROJ_009,Employee Wellness Program,HR,Low,2024,11,2024-11,2024,Q4,Overtime,0.9,USD,3270.13,2980.32,-289.81,Approved,2026-04-08 15:31:13
BUD00000306,EMP00018,bnelson018,Brandon Nelson,DEPT_003,Sales,Senior Account Executive,L3,PROJ_005,Customer Portal Enhancement,Product,Medium,2024,4,2024-04,2024,Q2,Contractor,0.75,USD,14850.09,15887.26,1037.17,Approved,2026-04-08 15:31:13
BUD00000307,EMP00108,jwilliams108,Jack Williams,DEPT_002,Product Management,Product Manager,L2,PROJ_009,Employee Wellness Program,HR,Low,2024,5,2024-05,2024,Q2,Capital,0.48,USD,4406.32,4776.51,370.19,Approved,2026-04-08 15:31:13
BUD00000308,EMP00116,sthompson116,Sharon Thompson,DEPT_009,Legal,General Counsel,M4,PROJ_009,Employee Wellness Program,HR,Low,2024,10,2024-10,2024,Q4,Overtime,0.91,USD,12480.85,13654.99,1174.14,Approved,2026-04-08 15:31:13
BUD00000309,EMP00066,jhill066,Jesse Hill,DEPT_003,Sales,Account Executive,L2,PROJ_014,Learning Management System,HR,Low,2024,5,2024-05,2024,Q2,Capital,0.39,USD,3808.93,4172.43,363.5,Pending,2026-04-08 15:31:13
BUD00000310,EMP00179,dherrera179,Donna Herrera,DEPT_002,Product Management,Director of Product,M3,PROJ_011,API Gateway Implementation,Infrastructure,High,2024,3,2024-03,2024,Q1,Overtime,0.92,USD,6841.42,7863.97,1022.55,Pending,2026-04-08 15:31:13
BUD00000311,EMP00051,jcook051,Joseph Cook,DEPT_002,Product Management,Senior Product Manager,L3,PROJ_014,Learning Management System,HR,Low,2024,8,2024-08,2024,Q3,Headcount,0.71,USD,9585.18,9417.85,-167.33,Approved,2026-04-08 15:31:13
BUD00000312,EMP00200,jortiz200,Juan Ortiz,DEPT_006,Finance,Director of Finance,M3,PROJ_008,Global Expansion Strategy,Strategy,High,2024,7,2024-07,2024,Q3,Operating,0.29,USD,866.39,911.6,45.21,Rejected,2026-04-08 15:31:13
BUD00000313,EMP00051,jcook051,Joseph Cook,DEPT_002,Product Management,Senior Product Manager,L3,PROJ_002,AI Platform Development,Product,High,2024,6,2024-06,2024,Q2,Capital,0.78,USD,10530.19,9425.33,-1104.86,Rejected,2026-04-08 15:31:13
BUD00000314,EMP00031,callen031,Cynthia Allen,DEPT_010,Research & Development,VP of Research,M4,PROJ_010,DevOps Automation,Infrastructure,Medium,2024,9,2024-09,2024,Q3,Overtime,0.81,USD,9097.78,8699.54,-398.24,Approved,2026-04-08 15:31:13
BUD00000315,EMP00056,dwoods056,Diane Woods,DEPT_004,Marketing,Senior Marketing Manager,L3,PROJ_007,Salesforce Integration,Integration,Medium,2024,11,2024-11,2024,Q4,Overtime,0.44,USD,1589.6,1405.05,-184.55,Approved,2026-04-08 15:31:13
BUD00000316,EMP00100,rfreeman100,Ryan Freeman,DEPT_008,Customer Success,Customer Success Associate,L1,PROJ_009,Employee Wellness Program,HR,Low,2024,5,2024-05,2024,Q2,Operating,0.59,USD,424.19,415.57,-8.62,Approved,2026-04-08 15:31:13
BUD00000317,EMP00189,cnguyen189,Catherine Nguyen,DEPT_001,Engineering,Senior Software Engineer,L3,PROJ_013,Supply Chain Optimization,Operations,High,2024,7,2024-07,2024,Q3,Contractor,0.8,USD,18370.8,19947.4,1576.6,Approved,2026-04-08 15:31:13
BUD00000318,EMP00098,rmorales098,Rachel Morales,DEPT_003,Sales,Sales Development Representative,L1,PROJ_013,Supply Chain Optimization,Operations,High,2024,5,2024-05,2024,Q2,Operating,0.63,USD,532.96,502.97,-29.99,Rejected,2026-04-08 15:31:13
BUD00000319,EMP00015,dellis015,Deborah Ellis,DEPT_003,Sales,Sales Development Representative,L1,PROJ_013,Supply Chain Optimization,Operations,High,2024,1,2024-01,2024,Q1,Headcount,0.54,USD,2628.95,2818.1,189.15,Rejected,2026-04-08 15:31:13
BUD00000320,EMP00087,ajenkins087,Andrew Jenkins,DEPT_002,Product Management,Product Manager,L2,PROJ_008,Global Expansion Strategy,Strategy,High,2024,12,2024-12,2024,Q4,Headcount,0.77,USD,7307.94,7738.78,430.84,Approved,2026-04-08 15:31:13
BUD00000321,EMP00067,scastro067,Samantha Castro,DEPT_008,Customer Success,Senior Customer Success Manager,L3,PROJ_007,Salesforce Integration,Integration,Medium,2024,10,2024-10,2024,Q4,Operating,0.92,USD,1671.4,1497.59,-173.81,Approved,2026-04-08 15:31:13
BUD00000322,EMP00153,pjohnson153,Paul Johnson,DEPT_009,Legal,Senior Legal Counsel,L3,PROJ_005,Customer Portal Enhancement,Product,Medium,2024,1,2024-01,2024,Q1,Contractor,0.66,USD,19978.2,17799.45,-2178.75,Approved,2026-04-08 15:31:13
BUD00000323,EMP00023,aevans023,Adam Evans,DEPT_010,Research & Development,Senior Research Scientist,L3,PROJ_009,Employee Wellness Program,HR,Low,2024,11,2024-11,2024,Q4,Contractor,0.48,USD,15563.94,16403.76,839.82,Pending,2026-04-08 15:31:13
BUD00000324,EMP00021,jflores021,Joshua Flores,DEPT_009,Legal,Senior Legal Counsel,L3,PROJ_007,Salesforce Integration,Integration,Medium,2024,11,2024-11,2024,Q4,Capital,0.64,USD,15493.23,14567.35,-925.88,Approved,2026-04-08 15:31:13
BUD00000325,EMP00094,mramos094,Madison Ramos,DEPT_002,Product Management,Director of Product,M3,PROJ_008,Global Expansion Strategy,Strategy,High,2024,5,2024-05,2024,Q2,Headcount,0.98,USD,28517.43,26024.93,-2492.5,Approved,2026-04-08 15:31:13
BUD00000326,EMP00155,tturner155,Terry Turner,DEPT_003,Sales,Sales Development Representative,L1,PROJ_003,Mobile App Redesign,Product,Medium,2024,8,2024-08,2024,Q3,Overtime,0.4,USD,521.31,532.56,11.25,Pending,2026-04-08 15:31:13
BUD00000327,EMP00067,scastro067,Samantha Castro,DEPT_008,Customer Success,Senior Customer Success Manager,L3,PROJ_007,Salesforce Integration,Integration,Medium,2024,8,2024-08,2024,Q3,Contractor,0.56,USD,10173.74,9481.87,-691.87,Rejected,2026-04-08 15:31:13
BUD00000328,EMP00129,jellis129,Jeremy Ellis,DEPT_009,Legal,General Counsel,M4,PROJ_014,Learning Management System,HR,Low,2024,12,2024-12,2024,Q4,Overtime,0.54,USD,4991.52,5001.68,10.16,Approved,2026-04-08 15:31:13
BUD00000329,EMP00087,ajenkins087,Andrew Jenkins,DEPT_002,Product Management,Product Manager,L2,PROJ_012,Market Analysis Tool,Product,Medium,2024,7,2024-07,2024,Q3,Capital,0.99,USD,9395.93,8351.87,-1044.06,Pending,2026-04-08 15:31:13
BUD00000330,EMP00137,smoore137,Shirley Moore,DEPT_001,Engineering,Staff Engineer,L4,PROJ_009,Employee Wellness Program,HR,Low,2024,1,2024-01,2024,Q1,Headcount,0.27,USD,5679.07,5729.57,50.5,Pending,2026-04-08 15:31:13
BUD00000331,EMP00091,jsanders091,Joshua Sanders,DEPT_008,Customer Success,Senior Customer Success Manager,L3,PROJ_003,Mobile App Redesign,Product,Medium,2024,1,2024-01,2024,Q1,Headcount,0.5,USD,5531.79,6308.34,776.55,Approved,2026-04-08 15:31:13
BUD00000332,EMP00063,dbrown063,Diane Brown,DEPT_003,Sales,Account Executive,L2,PROJ_015,Financial Reporting Automation,Finance,Medium,2024,9,2024-09,2024,Q3,Headcount,0.33,USD,3106.51,3477.33,370.82,Pending,2026-04-08 15:31:13
BUD00000333,EMP00003,swalker003,Sean Walker,DEPT_003,Sales,VP of Sales,M4,PROJ_013,Supply Chain Optimization,Operations,High,2024,4,2024-04,2024,Q2,Operating,0.44,USD,2193.16,2142.12,-51.04,Approved,2026-04-08 15:31:13
BUD00000334,EMP00178,kcarter178,Kelly Carter,DEPT_010,Research & Development,Senior Research Scientist,L3,PROJ_006,Security Compliance 2024,Compliance,High,2024,6,2024-06,2024,Q2,Operating,0.86,USD,2329.7,2093.9,-235.8,Pending,2026-04-08 15:31:13
BUD00000335,EMP00038,amorris038,Austin Morris,DEPT_002,Product Management,Senior Product Manager,L3,PROJ_004,Data Warehouse Modernization,Infrastructure,High,2024,10,2024-10,2024,Q4,Overtime,0.91,USD,3750.5,3840.8,90.3,Approved,2026-04-08 15:31:13
BUD00000336,EMP00059,mhernandez059,Melissa Hernandez,DEPT_005,Human Resources,CHRO,M4,PROJ_008,Global Expansion Strategy,Strategy,High,2024,2,2024-02,2024,Q1,Headcount,0.96,USD,37482.24,39289.69,1807.45,Pending,2026-04-08 15:31:13
BUD00000337,EMP00142,lwashington142,Larry Washington,DEPT_005,Human Resources,Director of HR,M3,PROJ_014,Learning Management System,HR,Low,2024,5,2024-05,2024,Q2,Operating,0.9,USD,2976.58,2612.24,-364.34,Approved,2026-04-08 15:31:13
BUD00000338,EMP00096,othompson096,Olivia Thompson,DEPT_005,Human Resources,HR Coordinator,L1,PROJ_013,Supply Chain Optimization,Operations,High,2024,5,2024-05,2024,Q2,Headcount,0.71,USD,3171.87,3424.93,253.06,Pending,2026-04-08 15:31:13
BUD00000339,EMP00082,mhenderson082,Madison Henderson,DEPT_008,Customer Success,Director of Customer Success,M3,PROJ_013,Supply Chain Optimization,Operations,High,2024,9,2024-09,2024,Q3,Overtime,0.46,USD,2221.02,2321.66,100.64,Approved,2026-04-08 15:31:13
BUD00000340,EMP00060,ccook060,Catherine Cook,DEPT_007,Operations,Operations Manager,L3,PROJ_009,Employee Wellness Program,HR,Low,2024,12,2024-12,2024,Q4,Overtime,0.66,USD,1684.83,1664.66,-20.17,Approved,2026-04-08 15:31:13
BUD00000341,EMP00039,dbrown039,Danielle Brown,DEPT_008,Customer Success,Director of Customer Success,M3,PROJ_011,API Gateway Implementation,Infrastructure,High,2024,6,2024-06,2024,Q2,Headcount,0.72,USD,14042.1,12822.87,-1219.23,Rejected,2026-04-08 15:31:13
BUD00000342,EMP00188,krivera188,Karen Rivera,DEPT_001,Engineering,Senior Software Engineer,L3,PROJ_001,Cloud Infrastructure Migration,Infrastructure,High,2024,7,2024-07,2024,Q3,Contractor,0.83,USD,17694.97,18993.11,1298.14,Approved,2026-04-08 15:31:13
BUD00000343,EMP00142,lwashington142,Larry Washington,DEPT_005,Human Resources,Director of HR,M3,PROJ_009,Employee Wellness Program,HR,Low,2024,8,2024-08,2024,Q3,Contractor,0.69,USD,22820.46,25136.15,2315.69,Approved,2026-04-08 15:31:13
BUD00000344,EMP00096,othompson096,Olivia Thompson,DEPT_005,Human Resources,HR Coordinator,L1,PROJ_004,Data Warehouse Modernization,Infrastructure,High,2024,6,2024-06,2024,Q2,Headcount,0.8,USD,3573.93,3437.66,-136.27,Rejected,2026-04-08 15:31:13
BUD00000345,EMP00054,rgonzalez054,Rose Gonzalez,DEPT_003,Sales,Regional Sales Director,M2,PROJ_010,DevOps Automation,Infrastructure,Medium,2024,12,2024-12,2024,Q4,Contractor,0.64,USD,18962.72,17876.49,-1086.23,Approved,2026-04-08 15:31:13
BUD00000346,EMP00051,jcook051,Joseph Cook,DEPT_002,Product Management,Senior Product Manager,L3,PROJ_005,Customer Portal Enhancement,Product,Medium,2024,10,2024-10,2024,Q4,Overtime,0.9,USD,3645.07,4013.38,368.31,Approved,2026-04-08 15:31:13
BUD00000347,EMP00034,ngarcia034,Noah Garcia,DEPT_003,Sales,Senior Account Executive,L3,PROJ_007,Salesforce Integration,Integration,Medium,2024,3,2024-03,2024,Q1,Overtime,0.45,USD,1482.38,1684.03,201.65,Rejected,2026-04-08 15:31:13
BUD00000348,EMP00118,sallen118,Sandra Allen,DEPT_003,Sales,VP of Sales,M4,PROJ_011,API Gateway Implementation,Infrastructure,High,2024,11,2024-11,2024,Q4,Contractor,0.88,USD,41145.28,35143.56,-6001.72,Approved,2026-04-08 15:31:13
BUD00000349,EMP00109,jhunter109,Joseph Hunter,DEPT_003,Sales,Regional Sales Director,M2,PROJ_013,Supply Chain Optimization,Operations,High,2024,3,2024-03,2024,Q1,Headcount,0.83,USD,14121.9,13545.46,-576.44,Approved,2026-04-08 15:31:13
BUD00000350,EMP00041,solson041,Samantha Olson,DEPT_002,Product Management,Director of Product,M3,PROJ_001,Cloud Infrastructure Migration,Infrastructure,High,2024,5,2024-05,2024,Q2,Contractor,0.71,USD,25033.8,26022.1,988.3,Approved,2026-04-08 15:31:13
BUD00000351,EMP00079,ckennedy079,Cynthia Kennedy,DEPT_004,Marketing,Director of Marketing,M3,PROJ_010,DevOps Automation,Infrastructure,Medium,2024,1,2024-01,2024,Q1,Operating,0.6,USD,1930.95,1851.57,-79.38,Approved,2026-04-08 15:31:13
BUD00000352,EMP00165,bhoward165,Beverly Howard,DEPT_010,Research & Development,Senior Research Scientist,L3,PROJ_002,AI Platform Development,Product,High,2024,10,2024-10,2024,Q4,Headcount,0.92,USD,16408.12,14607.46,-1800.66,Approved,2026-04-08 15:31:13
BUD00000353,EMP00132,nburns132,Nicholas Burns,DEPT_009,Legal,Legal Counsel,L2,PROJ_006,Security Compliance 2024,Compliance,High,2024,12,2024-12,2024,Q4,Operating,0.93,USD,2478.09,2241.81,-236.28,Rejected,2026-04-08 15:31:13
BUD00000354,EMP00026,bbryant026,Beverly Bryant,DEPT_002,Product Management,VP of Product,M4,PROJ_006,Security Compliance 2024,Compliance,High,2024,2,2024-02,2024,Q1,Operating,0.58,USD,2868.79,3284.65,415.86,Pending,2026-04-08 15:31:13
BUD00000355,EMP00103,psimpson103,Patricia Simpson,DEPT_009,Legal,Senior Legal Counsel,L3,PROJ_005,Customer Portal Enhancement,Product,Medium,2024,11,2024-11,2024,Q4,Headcount,0.67,USD,14719.29,14772.44,53.15,Pending,2026-04-08 15:31:13
BUD00000356,EMP00130,jyoung130,Jennifer Young,DEPT_008,Customer Success,Director of Customer Success,M3,PROJ_003,Mobile App Redesign,Product,Medium,2024,11,2024-11,2024,Q4,Operating,0.53,USD,1575.88,1586.01,10.13,Pending,2026-04-08 15:31:13
BUD00000357,EMP00114,wcollins114,William Collins,DEPT_005,Human Resources,Director of HR,M3,PROJ_008,Global Expansion Strategy,Strategy,High,2024,4,2024-04,2024,Q2,Contractor,0.98,USD,23686.97,26526.44,2839.47,Approved,2026-04-08 15:31:13
BUD00000358,EMP00053,pross053,Pamela Ross,DEPT_005,Human Resources,HR Business Partner,L2,PROJ_003,Mobile App Redesign,Product,Medium,2024,12,2024-12,2024,Q4,Capital,0.47,USD,4048.66,4065.69,17.03,Approved,2026-04-08 15:31:13
BUD00000359,EMP00091,jsanders091,Joshua Sanders,DEPT_008,Customer Success,Senior Customer Success Manager,L3,PROJ_002,AI Platform Development,Product,High,2024,5,2024-05,2024,Q2,Overtime,0.31,USD,1028.91,1136.97,108.06,Pending,2026-04-08 15:31:13
BUD00000360,EMP00096,othompson096,Olivia Thompson,DEPT_005,Human Resources,HR Coordinator,L1,PROJ_005,Customer Portal Enhancement,Product,Medium,2024,4,2024-04,2024,Q2,Overtime,0.94,USD,1259.81,1214.92,-44.89,Approved,2026-04-08 15:31:13
BUD00000361,EMP00149,ajames149,Aaron James,DEPT_004,Marketing,Director of Marketing,M3,PROJ_013,Supply Chain Optimization,Operations,High,2024,9,2024-09,2024,Q3,Operating,0.68,USD,2352.31,2043.32,-308.99,Approved,2026-04-08 15:31:13
BUD00000362,EMP00042,awells042,Alan Wells,DEPT_006,Finance,Senior Financial Analyst,L2,PROJ_009,Employee Wellness Program,HR,Low,2024,5,2024-05,2024,Q2,Headcount,0.54,USD,5246.15,5673.82,427.67,Approved,2026-04-08 15:31:13
BUD00000363,EMP00145,dclark145,Diane Clark,DEPT_002,Product Management,Senior Product Manager,L3,PROJ_003,Mobile App Redesign,Product,Medium,2024,8,2024-08,2024,Q3,Overtime,0.53,USD,2452.32,2557.04,104.72,Approved,2026-04-08 15:31:13
BUD00000364,EMP00050,kmorris050,Karen Morris,DEPT_008,Customer Success,Director of Customer Success,M3,PROJ_001,Cloud Infrastructure Migration,Infrastructure,High,2024,10,2024-10,2024,Q4,Overtime,0.95,USD,5571.25,5344.34,-226.91,Pending,2026-04-08 15:31:13
BUD00000365,EMP00031,callen031,Cynthia Allen,DEPT_010,Research & Development,VP of Research,M4,PROJ_015,Financial Reporting Automation,Finance,Medium,2024,12,2024-12,2024,Q4,Overtime,0.54,USD,6065.18,6210.32,145.14,Approved,2026-04-08 15:31:13
BUD00000366,EMP00169,jgordon169,Joshua Gordon,DEPT_009,Legal,Senior Legal Counsel,L3,PROJ_008,Global Expansion Strategy,Strategy,High,2024,3,2024-03,2024,Q1,Headcount,0.75,USD,19183.25,17047.25,-2136.0,Pending,2026-04-08 15:31:13
BUD00000367,EMP00131,grodriguez131,George Rodriguez,DEPT_001,Engineering,Senior Engineering Manager,M2,PROJ_015,Financial Reporting Automation,Finance,Medium,2024,12,2024-12,2024,Q4,Capital,0.4,USD,9092.07,9491.33,399.26,Approved,2026-04-08 15:31:13
BUD00000368,EMP00044,awoods044,Ann Woods,DEPT_004,Marketing,CMO,M4,PROJ_012,Market Analysis Tool,Product,Medium,2024,4,2024-04,2024,Q2,Headcount,0.7,USD,20672.28,17921.04,-2751.24,Pending,2026-04-08 15:31:13
BUD00000369,EMP00068,amyers068,Amanda Myers,DEPT_005,Human Resources,HR Coordinator,L1,PROJ_004,Data Warehouse Modernization,Infrastructure,High,2024,10,2024-10,2024,Q4,Operating,0.84,USD,722.52,707.3,-15.22,Rejected,2026-04-08 15:31:13
BUD00000370,EMP00012,dwebb012,Douglas Webb,DEPT_006,Finance,CFO,M4,PROJ_015,Financial Reporting Automation,Finance,Medium,2024,7,2024-07,2024,Q3,Overtime,0.42,USD,5225.08,5395.86,170.78,Pending,2026-04-08 15:31:13
BUD00000371,EMP00038,amorris038,Austin Morris,DEPT_002,Product Management,Senior Product Manager,L3,PROJ_007,Salesforce Integration,Integration,Medium,2024,4,2024-04,2024,Q2,Capital,0.33,USD,4533.57,4613.04,79.47,Approved,2026-04-08 15:31:13
BUD00000372,EMP00098,rmorales098,Rachel Morales,DEPT_003,Sales,Sales Development Representative,L1,PROJ_014,Learning Management System,HR,Low,2024,3,2024-03,2024,Q1,Operating,0.56,USD,473.75,466.2,-7.55,Approved,2026-04-08 15:31:13
BUD00000373,EMP00110,scollins110,Steven Collins,DEPT_007,Operations,Operations Manager,L3,PROJ_003,Mobile App Redesign,Product,Medium,2024,5,2024-05,2024,Q2,Overtime,0.86,USD,2254.36,2261.63,7.27,Pending,2026-04-08 15:31:13
BUD00000374,EMP00090,jclark090,Joan Clark,DEPT_009,Legal,Legal Counsel,L2,PROJ_014,Learning Management System,HR,Low,2024,10,2024-10,2024,Q4,Capital,0.65,USD,9006.51,9708.36,701.85,Approved,2026-04-08 15:31:13
BUD00000375,EMP00006,sruiz006,Sarah Ruiz,DEPT_006,Finance,Finance Manager,L3,PROJ_014,Learning Management System,HR,Low,2024,5,2024-05,2024,Q2,Operating,0.8,USD,1617.15,1757.68,140.53,Pending,2026-04-08 15:31:13
BUD00000376,EMP00033,egibson033,Eric Gibson,DEPT_005,Human Resources,Senior HR Business Partner,L3,PROJ_011,API Gateway Implementation,Infrastructure,High,2024,1,2024-01,2024,Q1,Capital,0.91,USD,10582.77,11103.27,520.5,Approved,2026-04-08 15:31:13
BUD00000377,EMP00019,ccampbell019,Carol Campbell,DEPT_008,Customer Success,Customer Success Manager,L2,PROJ_003,Mobile App Redesign,Product,Medium,2024,11,2024-11,2024,Q4,Capital,0.57,USD,4668.2,4292.6,-375.6,Approved,2026-04-08 15:31:13
BUD00000378,EMP00198,vbarnes198,Victoria Barnes,DEPT_005,Human Resources,CHRO,M4,PROJ_007,Salesforce Integration,Integration,Medium,2024,10,2024-10,2024,Q4,Contractor,0.97,USD,40738.18,45607.76,4869.58,Approved,2026-04-08 15:31:13
BUD00000379,EMP00150,jfoster150,James Foster,DEPT_002,Product Management,Director of Product,M3,PROJ_009,Employee Wellness Program,HR,Low,2024,4,2024-04,2024,Q2,Capital,0.7,USD,22568.76,22357.42,-211.34,Rejected,2026-04-08 15:31:13
BUD00000380,EMP00145,dclark145,Diane Clark,DEPT_002,Product Management,Senior Product Manager,L3,PROJ_013,Supply Chain Optimization,Operations,High,2024,7,2024-07,2024,Q3,Overtime,0.54,USD,2498.59,2422.18,-76.41,Pending,2026-04-08 15:31:13
BUD00000381,EMP00177,hgibson177,Hannah Gibson,DEPT_002,Product Management,Associate Product Manager,L1,PROJ_002,AI Platform Development,Product,High,2024,12,2024-12,2024,Q4,Operating,0.92,USD,923.78,792.86,-130.92,Rejected,2026-04-08 15:31:13
BUD00000382,EMP00110,scollins110,Steven Collins,DEPT_007,Operations,Operations Manager,L3,PROJ_011,API Gateway Implementation,Infrastructure,High,2024,7,2024-07,2024,Q3,Operating,0.58,USD,760.19,706.1,-54.09,Approved,2026-04-08 15:31:13
BUD00000383,EMP00172,hcastro172,Harold Castro,DEPT_003,Sales,Regional Sales Director,M2,PROJ_012,Market Analysis Tool,Product,Medium,2024,2,2024-02,2024,Q1,Contractor,0.45,USD,13632.01,13032.6,-599.41,Pending,2026-04-08 15:31:13
BUD00000384,EMP00028,arobinson028,Anthony Robinson,DEPT_007,Operations,COO,M4,PROJ_001,Cloud Infrastructure Migration,Infrastructure,High,2024,2,2024-02,2024,Q1,Capital,0.64,USD,21245.49,19963.2,-1282.29,Approved,2026-04-08 15:31:13
BUD00000385,EMP00115,cgonzalez115,Cynthia Gonzalez,DEPT_002,Product Management,Associate Product Manager,L1,PROJ_015,Financial Reporting Automation,Finance,Medium,2024,5,2024-05,2024,Q2,Overtime,0.9,USD,1892.2,1844.52,-47.68,Approved,2026-04-08 15:31:13
BUD00000386,EMP00123,creed123,Carl Reed,DEPT_005,Human Resources,Senior HR Business Partner,L3,PROJ_005,Customer Portal Enhancement,Product,Medium,2024,8,2024-08,2024,Q3,Operating,0.62,USD,1105.03,1011.3,-93.73,Approved,2026-04-08 15:31:13
BUD00000387,EMP00076,agray076,Andrea Gray,DEPT_010,Research & Development,Principal Research Scientist,L4,PROJ_003,Mobile App Redesign,Product,Medium,2024,3,2024-03,2024,Q1,Headcount,0.59,USD,15205.53,16944.48,1738.95,Approved,2026-04-08 15:31:13
BUD00000388,EMP00036,award036,Amy Ward,DEPT_003,Sales,Account Executive,L2,PROJ_015,Financial Reporting Automation,Finance,Medium,2024,11,2024-11,2024,Q4,Overtime,0.88,USD,2563.57,2377.05,-186.52,Approved,2026-04-08 15:31:13
BUD00000389,EMP00056,dwoods056,Diane Woods,DEPT_004,Marketing,Senior Marketing Manager,L3,PROJ_004,Data Warehouse Modernization,Infrastructure,High,2024,8,2024-08,2024,Q3,Headcount,0.42,USD,5057.81,4557.28,-500.53,Approved,2026-04-08 15:31:13
BUD00000390,EMP00087,ajenkins087,Andrew Jenkins,DEPT_002,Product Management,Product Manager,L2,PROJ_015,Financial Reporting Automation,Finance,Medium,2024,1,2024-01,2024,Q1,Operating,0.34,USD,484.03,435.49,-48.54,Approved,2026-04-08 15:31:13
BUD00000391,EMP00105,kcollins105,Kyle Collins,DEPT_003,Sales,VP of Sales,M4,PROJ_013,Supply Chain Optimization,Operations,High,2024,8,2024-08,2024,Q3,Contractor,0.94,USD,45351.0,39113.42,-6237.58,Rejected,2026-04-08 15:31:13
BUD00000392,EMP00105,kcollins105,Kyle Collins,DEPT_003,Sales,VP of Sales,M4,PROJ_008,Global Expansion Strategy,Strategy,High,2024,1,2024-01,2024,Q1,Overtime,0.96,USD,9263.18,8291.81,-971.37,Approved,2026-04-08 15:31:13
BUD00000393,EMP00079,ckennedy079,Cynthia Kennedy,DEPT_004,Marketing,Director of Marketing,M3,PROJ_010,DevOps Automation,Infrastructure,Medium,2024,10,2024-10,2024,Q4,Contractor,0.67,USD,21562.28,24522.31,2960.03,Approved,2026-04-08 15:31:13
BUD00000394,EMP00050,kmorris050,Karen Morris,DEPT_008,Customer Success,Director of Customer Success,M3,PROJ_010,DevOps Automation,Infrastructure,Medium,2024,7,2024-07,2024,Q3,Contractor,0.69,USD,20232.44,18612.19,-1620.25,Approved,2026-04-08 15:31:13
BUD00000395,EMP00171,wbutler171,Walter Butler,DEPT_005,Human Resources,CHRO,M4,PROJ_012,Market Analysis Tool,Product,Medium,2024,6,2024-06,2024,Q2,Headcount,0.66,USD,26756.95,27810.68,1053.73,Rejected,2026-04-08 15:31:13
BUD00000396,EMP00023,aevans023,Adam Evans,DEPT_010,Research & Development,Senior Research Scientist,L3,PROJ_009,Employee Wellness Program,HR,Low,2024,6,2024-06,2024,Q2,Overtime,0.88,USD,5706.78,5968.47,261.69,Rejected,2026-04-08 15:31:13
BUD00000397,EMP00070,cmorris070,Carol Morris,DEPT_007,Operations,Operations Associate,L1,PROJ_012,Market Analysis Tool,Product,Medium,2024,8,2024-08,2024,Q3,Operating,0.7,USD,517.44,449.38,-68.06,Pending,2026-04-08 15:31:13
BUD00000398,EMP00142,lwashington142,Larry Washington,DEPT_005,Human Resources,Director of HR,M3,PROJ_001,Cloud Infrastructure Migration,Infrastructure,High,2024,6,2024-06,2024,Q2,Headcount,0.32,USD,7055.6,7005.51,-50.09,Approved,2026-04-08 15:31:13
BUD00000399,EMP00026,bbryant026,Beverly Bryant,DEPT_002,Product Management,VP of Product,M4,PROJ_009,Employee Wellness Program,HR,Low,2024,12,2024-12,2024,Q4,Capital,0.82,USD,27039.16,25342.68,-1696.48,Approved,2026-04-08 15:31:13
BUD00000400,EMP00022,djames022,Douglas James,DEPT_005,Human Resources,CHRO,M4,PROJ_012,Market Analysis Tool,Product,Medium,2024,2,2024-02,2024,Q1,Headcount,0.39,USD,13084.44,14566.27,1481.83,Approved,2026-04-08 15:31:13
BUD00000401,EMP00121,jmartin121,Jerry Martin,DEPT_002,Product Management,VP of Product,M4,PROJ_012,Market Analysis Tool,Product,Medium,2024,10,2024-10,2024,Q4,Capital,0.43,USD,17553.67,17270.28,-283.39,Approved,2026-04-08 15:31:13
BUD00000402,EMP00047,banderson047,Billy Anderson,DEPT_001,Engineering,Software Engineer II,L2,PROJ_005,Customer Portal Enhancement,Product,Medium,2024,1,2024-01,2024,Q1,Operating,0.9,USD,1591.36,1484.18,-107.18,Approved,2026-04-08 15:31:13
BUD00000403,EMP00138,kowens138,Kyle Owens,DEPT_005,Human Resources,CHRO,M4,PROJ_013,Supply Chain Optimization,Operations,High,2024,11,2024-11,2024,Q4,Capital,0.83,USD,25173.07,23947.67,-1225.4,Approved,2026-04-08 15:31:13
BUD00000404,EMP00196,kadams196,Kyle Adams,DEPT_004,Marketing,Marketing Manager,L2,PROJ_009,Employee Wellness Program,HR,Low,2024,7,2024-07,2024,Q3,Contractor,0.89,USD,13188.69,15060.38,1871.69,Rejected,2026-04-08 15:31:13
BUD00000405,EMP00054,rgonzalez054,Rose Gonzalez,DEPT_003,Sales,Regional Sales Director,M2,PROJ_009,Employee Wellness Program,HR,Low,2024,8,2024-08,2024,Q3,Overtime,0.35,USD,2074.05,2075.47,1.42,Approved,2026-04-08 15:31:13
BUD00000406,EMP00008,jvargas008,Julie Vargas,DEPT_010,Research & Development,VP of Research,M4,PROJ_005,Customer Portal Enhancement,Product,Medium,2024,3,2024-03,2024,Q1,Operating,0.58,USD,2939.52,3123.59,184.07,Approved,2026-04-08 15:31:13
BUD00000407,EMP00191,apatterson191,Amber Patterson,DEPT_001,Engineering,Software Engineer II,L2,PROJ_012,Market Analysis Tool,Product,Medium,2024,2,2024-02,2024,Q1,Operating,0.89,USD,1623.1,1596.34,-26.76,Approved,2026-04-08 15:31:13
BUD00000408,EMP00181,tmorales181,Timothy Morales,DEPT_003,Sales,Regional Sales Director,M2,PROJ_014,Learning Management System,HR,Low,2024,1,2024-01,2024,Q1,Capital,0.74,USD,14156.26,14252.68,96.42,Approved,2026-04-08 15:31:13
BUD00000409,EMP00007,ahoward007,Ann Howard,DEPT_007,Operations,Operations Associate,L1,PROJ_010,DevOps Automation,Infrastructure,Medium,2024,2,2024-02,2024,Q1,Capital,0.82,USD,3591.39,4065.95,474.56,Approved,2026-04-08 15:31:13
BUD00000410,EMP00200,jortiz200,Juan Ortiz,DEPT_006,Finance,Director of Finance,M3,PROJ_009,Employee Wellness Program,HR,Low,2024,7,2024-07,2024,Q3,Capital,0.94,USD,18721.98,20437.6,1715.62,Rejected,2026-04-08 15:31:13
BUD00000411,EMP00078,aking078,Anna King,DEPT_002,Product Management,VP of Product,M4,PROJ_001,Cloud Infrastructure Migration,Infrastructure,High,2024,3,2024-03,2024,Q1,Operating,0.27,USD,1240.48,1392.4,151.92,Rejected,2026-04-08 15:31:13
BUD00000412,EMP00180,jhenderson180,Joshua Henderson,DEPT_006,Finance,Senior Financial Analyst,L2,PROJ_007,Salesforce Integration,Integration,Medium,2024,12,2024-12,2024,Q4,Contractor,0.41,USD,5204.23,5524.67,320.44,Pending,2026-04-08 15:31:13
BUD00000413,EMP00034,ngarcia034,Noah Garcia,DEPT_003,Sales,Senior Account Executive,L3,PROJ_005,Customer Portal Enhancement,Product,Medium,2024,3,2024-03,2024,Q1,Capital,0.78,USD,8564.86,9170.83,605.97,Approved,2026-04-08 15:31:13
BUD00000414,EMP00025,bkelly025,Brittany Kelly,DEPT_007,Operations,Operations Manager,L3,PROJ_009,Employee Wellness Program,HR,Low,2024,12,2024-12,2024,Q4,Contractor,0.41,USD,5636.52,5257.8,-378.72,Approved,2026-04-08 15:31:13
BUD00000415,EMP00001,awilliams001,Angela Williams,DEPT_005,Human Resources,HR Coordinator,L1,PROJ_001,Cloud Infrastructure Migration,Infrastructure,High,2024,4,2024-04,2024,Q2,Headcount,0.9,USD,4804.43,5192.15,387.72,Approved,2026-04-08 15:31:13
BUD00000416,EMP00116,sthompson116,Sharon Thompson,DEPT_009,Legal,General Counsel,M4,PROJ_014,Learning Management System,HR,Low,2024,6,2024-06,2024,Q2,Overtime,0.58,USD,7954.83,7928.95,-25.88,Approved,2026-04-08 15:31:13
BUD00000417,EMP00068,amyers068,Amanda Myers,DEPT_005,Human Resources,HR Coordinator,L1,PROJ_015,Financial Reporting Automation,Finance,Medium,2024,11,2024-11,2024,Q4,Headcount,0.27,USD,1548.25,1776.19,227.94,Pending,2026-04-08 15:31:13
BUD00000418,EMP00169,jgordon169,Joshua Gordon,DEPT_009,Legal,Senior Legal Counsel,L3,PROJ_009,Employee Wellness Program,HR,Low,2024,4,2024-04,2024,Q2,Overtime,0.38,USD,2915.85,2831.13,-84.72,Approved,2026-04-08 15:31:13
BUD00000419,EMP00106,bmorgan106,Brian Morgan,DEPT_006,Finance,Financial Analyst,L1,PROJ_015,Financial Reporting Automation,Finance,Medium,2024,3,2024-03,2024,Q1,Overtime,0.99,USD,1704.11,1663.68,-40.43,Approved,2026-04-08 15:31:13
BUD00000420,EMP00061,jrussell061,James Russell,DEPT_001,Engineering,Director of Engineering,M3,PROJ_009,Employee Wellness Program,HR,Low,2024,1,2024-01,2024,Q1,Headcount,0.9,USD,26812.05,25635.39,-1176.66,Approved,2026-04-08 15:31:13
BUD00000421,EMP00107,ddavis107,Danielle Davis,DEPT_004,Marketing,Director of Marketing,M3,PROJ_008,Global Expansion Strategy,Strategy,High,2024,11,2024-11,2024,Q4,Overtime,0.48,USD,2877.78,3209.96,332.18,Pending,2026-04-08 15:31:13
BUD00000422,EMP00012,dwebb012,Douglas Webb,DEPT_006,Finance,CFO,M4,PROJ_006,Security Compliance 2024,Compliance,High,2024,9,2024-09,2024,Q3,Operating,0.98,USD,6095.93,6833.5,737.57,Approved,2026-04-08 15:31:13
BUD00000423,EMP00029,hramirez029,Hannah Ramirez,DEPT_001,Engineering,Principal Engineer,L5,PROJ_004,Data Warehouse Modernization,Infrastructure,High,2024,11,2024-11,2024,Q4,Headcount,0.42,USD,11916.38,12835.69,919.31,Approved,2026-04-08 15:31:13
BUD00000424,EMP00120,gjones120,Gregory Jones,DEPT_006,Finance,Finance Manager,L3,PROJ_013,Supply Chain Optimization,Operations,High,2024,9,2024-09,2024,Q3,Operating,0.49,USD,947.35,954.33,6.98,Approved,2026-04-08 15:31:13
BUD00000425,EMP00174,scox174,Susan Cox,DEPT_007,Operations,Operations Specialist,L2,PROJ_003,Mobile App Redesign,Product,Medium,2024,4,2024-04,2024,Q2,Capital,0.9,USD,5229.6,5202.51,-27.09,Approved,2026-04-08 15:31:13
"""

# ── Save CSV ───────────────────────────────────────────────────────────────
full_csv = CSV_HEADER + CSV_ROWS
with open('headcount_budget_sample.csv', 'w') as f:
    f.write(full_csv)
print(f"✅ Saved {len(CSV_ROWS.strip().split(chr(10)))} data rows to headcount_budget_sample.csv")

# ── Read & analyze ─────────────────────────────────────────────────────────
reader = csv.DictReader(io.StringIO(full_csv))
rows = list(reader)
print(f"Loaded {len(rows)} records")

for r in rows:
    r['budget_amount'] = float(r['budget_amount'])
    r['actual_amount'] = float(r['actual_amount'])
    r['variance'] = float(r['variance'])
    r['fte'] = float(r['fte'])

OUT = 'chart_output'
os.makedirs(OUT, exist_ok=True)

# Colors
COLORS = {
    'Approved': '#22c55e', 'Rejected': '#ef4444', 'Pending': '#f59e0b',
    'Headcount': '#3b82f6', 'Contractor': '#8b5cf6', 'Operating': '#06b6d4',
    'Capital': '#f97316', 'Overtime': '#ec4899',
}

# ── CHART 1: Budget vs Actual by Department ──────────────────────────────────
fig, ax = plt.subplots(figsize=(12, 6))
dept_agg = defaultdict(lambda: {'budget': 0, 'actual': 0})
for r in rows:
    d = r['department_name']
    dept_agg[d]['budget'] += r['budget_amount']
    dept_agg[d]['actual'] += r['actual_amount']
depts = sorted(dept_agg.keys(), key=lambda d: -dept_agg[d]['budget'])
x = np.arange(len(depts))
w = 0.35
budgets = [dept_agg[d]['budget'] for d in depts]
actuals = [dept_agg[d]['actual'] for d in depts]
ax.bar(x - w/2, budgets, w, label='Budget', color='#60a5fa', edgecolor='#2563eb', linewidth=0.5)
ax.bar(x + w/2, actuals, w, label='Actual', color='#34d399', edgecolor='#059669', linewidth=0.5)
for i, (b, a) in enumerate(zip(budgets, actuals)):
    ax.text(i, max(b, a) + max(budgets)*0.01, f'${b/1000:.0f}K/${a/1000:.0f}K', ha='center', fontsize=7, rotation=45)
ax.set_xticks(x); ax.set_xticklabels(depts, rotation=25, ha='right')
ax.set_ylabel('Amount (USD)'); ax.set_title('Budget vs Actual by Department', fontsize=14, fontweight='bold')
ax.yaxis.set_major_formatter(mticker.FuncFormatter(lambda v, _: f'${v/1000:.0f}K'))
ax.legend(); ax.spines['top'].set_visible(False); ax.spines['right'].set_visible(False)
plt.tight_layout(); fig.savefig(f'{OUT}/01_budget_vs_actual_dept.png', dpi=150); plt.close()
print("Chart 1 done")

# ── CHART 2: Budget Type Distribution ────────────────────────────────────────
fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(14, 6))
bt_count = Counter(r['budget_type'] for r in rows)
bt_amount = defaultdict(float)
for r in rows: bt_amount[r['budget_type']] += r['budget_amount']
labels_bt = [k for k, _ in bt_count.most_common()]
colors_bt = [COLORS.get(k, '#94a3b8') for k in labels_bt]
ax1.pie([bt_count[k] for k in labels_bt], labels=None, autopct='%1.1f%%', colors=colors_bt, startangle=90, pctdistance=0.75, wedgeprops={'edgecolor': 'white', 'linewidth': 1.5})
ax1.set_title('By Record Count', fontsize=12, fontweight='bold')
ax2.pie([bt_amount[k] for k in labels_bt], labels=None, autopct='%1.1f%%', colors=colors_bt, startangle=90, pctdistance=0.75, wedgeprops={'edgecolor': 'white', 'linewidth': 1.5})
ax2.set_title('By Budget Amount', fontsize=12, fontweight='bold')
fig.legend([plt.Rectangle((0,0),1,1,color=colors_bt[i]) for i in range(len(labels_bt))],
           [f'{k} (${bt_amount[k]/1000:.1f}K)' for k in labels_bt], title='Budget Type', loc='lower center', ncol=5, fontsize=9)
fig.suptitle('Budget Type Distribution', fontsize=14, fontweight='bold', y=1.02)
plt.tight_layout(); fig.savefig(f'{OUT}/02_budget_type_dist.png', dpi=150, bbox_inches='tight'); plt.close()
print("Chart 2 done")

# ── CHART 3: Status + Variance ──────────────────────────────────────────────
fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(14, 6))
status_count = Counter(r['status'] for r in rows)
status_labels = [k for k in ['Approved', 'Rejected', 'Pending'] if k in status_count]
status_vals = [status_count[k] for k in status_labels]
bars = ax1.bar(status_labels, status_vals, color=[COLORS[k] for k in status_labels], edgecolor='white', linewidth=1.5, width=0.5)
for bar, v in zip(bars, status_vals):
    ax1.text(bar.get_x() + bar.get_width()/2, bar.get_height() + 2, f'{v}\n({v/len(rows)*100:.1f}%)', ha='center', va='bottom', fontweight='bold')
ax1.set_ylabel('Record Count'); ax1.set_title('Budget Approval Status', fontsize=13, fontweight='bold')
ax1.spines['top'].set_visible(False); ax1.spines['right'].set_visible(False)

status_var = defaultdict(list)
for r in rows: status_var[r['status']].append(r['variance'])
status_order = [k for k in ['Approved', 'Rejected', 'Pending'] if k in status_var]
bp = ax2.boxplot([status_var[k] for k in status_order], tick_labels=status_order, patch_artist=True, widths=0.4)
for patch, color in zip(bp['boxes'], [COLORS[k] for k in status_order]):
    patch.set_facecolor(color); patch.set_alpha(0.3)
for median in bp['medians']: median.set_color('#1e293b'); median.set_linewidth(2)
ax2.axhline(y=0, color='#94a3b8', linestyle='--', linewidth=0.8)
ax2.set_ylabel('Variance (Actual - Budget)'); ax2.set_title('Variance Distribution by Status', fontsize=13, fontweight='bold')
ax2.yaxis.set_major_formatter(mticker.FuncFormatter(lambda v, _: f'${v:,.0f}'))
ax2.spines['top'].set_visible(False); ax2.spines['right'].set_visible(False)
plt.tight_layout(); fig.savefig(f'{OUT}/03_status_variance.png', dpi=150); plt.close()
print("Chart 3 done")

# ── CHART 4: Monthly Trend ──────────────────────────────────────────────────
fig, ax = plt.subplots(figsize=(14, 6))
month_data = defaultdict(lambda: {'budget': 0, 'actual': 0, 'count': 0})
for r in rows:
    m = int(r['budget_month'])
    month_data[m]['budget'] += r['budget_amount']
    month_data[m]['actual'] += r['actual_amount']
    month_data[m]['count'] += 1
months = sorted(month_data.keys())
month_labels = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
mb = [month_data[m]['budget'] for m in months]
ma = [month_data[m]['actual'] for m in months]
mc = [month_data[m]['count'] for m in months]
ax.fill_between(range(len(months)), mb, alpha=0.15, color='#3b82f6')
ax.fill_between(range(len(months)), ma, alpha=0.15, color='#10b981')
ax.plot(range(len(months)), mb, 'o-', color='#2563eb', linewidth=2.5, markersize=8, label='Budget')
ax.plot(range(len(months)), ma, 's-', color='#059669', linewidth=2.5, markersize=8, label='Actual')
for i, (b, a, c) in enumerate(zip(mb, ma, mc)):
    ax.text(i, max(b, a) + max(mb+ma)*0.02, f'{c} records', ha='center', fontsize=8, color='#64748b')
ax.set_xticks(range(len(months))); ax.set_xticklabels([month_labels[m-1] for m in months])
ax.set_xlabel('Month (2024)'); ax.set_ylabel('Amount (USD)')
ax.set_title('Monthly Budget Trend (2024)', fontsize=14, fontweight='bold')
ax.yaxis.set_major_formatter(mticker.FuncFormatter(lambda v, _: f'${v/1000:.0f}K'))
ax.legend(); ax.spines['top'].set_visible(False); ax.spines['right'].set_visible(False)
plt.tight_layout(); fig.savefig(f'{OUT}/04_monthly_trend.png', dpi=150); plt.close()
print("Chart 4 done")

# ── CHART 5: Project Type ──────────────────────────────────────────────────
fig, ax = plt.subplots(figsize=(10, 6))
pt_data = defaultdict(lambda: {'budget': 0, 'count': 0})
for r in rows:
    pt = r['project_type']
    pt_data[pt]['budget'] += r['budget_amount']
    pt_data[pt]['count'] += 1
pt_sorted = sorted(pt_data.items(), key=lambda x: -x[1]['budget'])
pt_labels = [p[0] for p in pt_sorted]
pt_budgets = [p[1]['budget'] for p in pt_sorted]
pt_counts = [p[1]['count'] for p in pt_sorted]
pt_colors_map = {'Infrastructure':'#3b82f6','Product':'#8b5cf6','Integration':'#06b6d4','Strategy':'#f97316','Compliance':'#ef4444','HR':'#ec4899','Operations':'#22c55e','Finance':'#f59e0b'}
pt_colors = [pt_colors_map.get(l, '#94a3b8') for l in pt_labels]
bars = ax.barh(range(len(pt_labels)), pt_budgets, color=pt_colors, edgecolor='white', linewidth=1.2, height=0.6)
for i, (bar, cnt) in enumerate(zip(bars, pt_counts)):
    ax.text(bar.get_width() + max(pt_budgets)*0.01, bar.get_y() + bar.get_height()/2,
            f'${bar.get_width()/1000:.1f}K  ({cnt} records)', ha='left', va='center', fontsize=10)
ax.set_yticks(range(len(pt_labels))); ax.set_yticklabels(pt_labels)
ax.set_xlabel('Total Budget (USD)'); ax.set_title('Budget by Project Type', fontsize=14, fontweight='bold')
ax.xaxis.set_major_formatter(mticker.FuncFormatter(lambda v, _: f'${v/1000:.0f}K'))
ax.invert_yaxis(); ax.spines['top'].set_visible(False); ax.spines['right'].set_visible(False)
plt.tight_layout(); fig.savefig(f'{OUT}/05_project_type.png', dpi=150); plt.close()
print("Chart 5 done")

# ── CHART 6: Position Level ────────────────────────────────────────────────
fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(14, 6))
level_count = Counter(r['position_level'] for r in rows)
level_order = ['L1','L2','L3','L4','L5','M1','M2','M3','M4']
level_labels_present = [l for l in level_order if l in level_count]
level_vals = [level_count[l] for l in level_labels_present]
level_colors = ['#93c5fd','#60a5fa','#3b82f6','#2563eb','#1d4ed8','#fca5a5','#f87171','#ef4444','#dc2626']
lc = [level_colors[level_order.index(l)] for l in level_labels_present]
bars = ax1.bar(level_labels_present, level_vals, color=lc, edgecolor='white', linewidth=1.5, width=0.6)
for bar, v in zip(bars, level_vals): ax1.text(bar.get_x()+bar.get_width()/2, bar.get_height()+1, str(v), ha='center', va='bottom', fontweight='bold')
ax1.set_ylabel('Record Count'); ax1.set_title('Record Count by Position Level', fontsize=13, fontweight='bold')
ax1.spines['top'].set_visible(False); ax1.spines['right'].set_visible(False)
level_fte = defaultdict(list)
for r in rows: level_fte[r['position_level']].append(r['fte'])
lv_ordered = [l for l in level_order if l in level_fte]
lv_avg_fte = [np.mean(level_fte[l]) for l in lv_ordered]
ax2.bar(lv_ordered, lv_avg_fte, color=[level_colors[level_order.index(l)] for l in lv_ordered], edgecolor='white', linewidth=1.5, width=0.6, alpha=0.8)
for i, v in enumerate(lv_avg_fte): ax2.text(i, v+0.01, f'{v:.2f}', ha='center', va='bottom', fontweight='bold', fontsize=9)
ax2.set_ylabel('Avg FTE'); ax2.set_ylim(0, 1.1); ax2.set_title('Avg FTE by Position Level', fontsize=13, fontweight='bold')
ax2.axhline(y=0.5, color='#94a3b8', linestyle='--', linewidth=0.8, alpha=0.5)
ax2.spines['top'].set_visible(False); ax2.spines['right'].set_visible(False)
plt.tight_layout(); fig.savefig(f'{OUT}/06_position_level.png', dpi=150); plt.close()
print("Chart 6 done")

# ── CHART 7: Top 10 Projects ───────────────────────────────────────────────
fig, ax = plt.subplots(figsize=(12, 7))
proj_data = defaultdict(lambda: {'budget': 0, 'actual': 0, 'count': 0, 'type': ''})
for r in rows:
    pn = r['project_name']
    proj_data[pn]['budget'] += r['budget_amount']
    proj_data[pn]['actual'] += r['actual_amount']
    proj_data[pn]['count'] += 1
    proj_data[pn]['type'] = r['project_type']
top_projs = sorted(proj_data.items(), key=lambda x: -x[1]['budget'])[:10]
proj_names = [p[0] for p in top_projs]
proj_budgets = [p[1]['budget'] for p in top_projs]
proj_actuals = [p[1]['actual'] for p in top_projs]
x = np.arange(len(proj_names))
w = 0.3
ax.bar(x - w/2, proj_budgets, w, label='Budget', color='#60a5fa', edgecolor='#2563eb', linewidth=0.5)
ax.bar(x + w/2, proj_actuals, w, label='Actual', color='#34d399', edgecolor='#059669', linewidth=0.5)
for i, (name, data) in enumerate(top_projs):
    ax.text(i, 0, data['type'], ha='center', va='bottom', fontsize=7, color='#64748b', style='italic', alpha=0.7)
    ax.text(i, max(proj_budgets[i], proj_actuals[i]) + max(proj_budgets)*0.01, f"{data['count']} records", ha='center', fontsize=8)
ax.set_xticks(x); ax.set_xticklabels(proj_names, rotation=20, ha='right', fontsize=9)
ax.set_ylabel('Amount (USD)'); ax.set_title('Top 10 Projects by Budget', fontsize=14, fontweight='bold')
ax.yaxis.set_major_formatter(mticker.FuncFormatter(lambda v, _: f'${v/1000:.0f}K'))
ax.legend(); ax.spines['top'].set_visible(False); ax.spines['right'].set_visible(False)
plt.tight_layout(); fig.savefig(f'{OUT}/07_top_projects.png', dpi=150); plt.close()
print("Chart 7 done")

# ── CHART 8: Quarterly ─────────────────────────────────────────────────────
fig, ax = plt.subplots(figsize=(10, 6))
q_data = defaultdict(lambda: {'budget': 0, 'actual': 0, 'approved': 0, 'rejected': 0, 'pending': 0})
for r in rows:
    q = r['fiscal_quarter']
    q_data[q]['budget'] += r['budget_amount']
    q_data[q]['actual'] += r['actual_amount']
    if r['status'] == 'Approved': q_data[q]['approved'] += 1
    elif r['status'] == 'Rejected': q_data[q]['rejected'] += 1
    else: q_data[q]['pending'] += 1
qs = ['Q1','Q2','Q3','Q4']
x = np.arange(len(qs))
w = 0.3
q_b = [q_data[q]['budget'] for q in qs]
q_a = [q_data[q]['actual'] for q in qs]
ax.bar(x - w/2, q_b, w, label='Budget', color='#60a5fa', edgecolor='#2563eb', linewidth=0.5)
ax.bar(x + w/2, q_a, w, label='Actual', color='#34d399', edgecolor='#059669', linewidth=0.5)
for i in range(4):
    ax.text(i, max(q_b[i], q_a[i]) + max(q_b)*0.01, f'${q_b[i]/1000:.0f}K / ${q_a[i]/1000:.0f}K', ha='center', fontsize=9, fontweight='bold')
    d = q_data[qs[i]]
    ax.text(i, max(q_b[i], q_a[i])*0.08, f'Approved:{d["approved"]}  Rejected:{d["rejected"]}  Pending:{d["pending"]}',
            ha='center', fontsize=8, color='#475569')
ax.set_xticks(x); ax.set_xticklabels(qs)
ax.set_ylabel('Amount (USD)'); ax.set_title('Quarterly Budget Overview', fontsize=14, fontweight='bold')
ax.yaxis.set_major_formatter(mticker.FuncFormatter(lambda v, _: f'${v/1000:.0f}K'))
ax.legend(); ax.spines['top'].set_visible(False); ax.spines['right'].set_visible(False)
plt.tight_layout(); fig.savefig(f'{OUT}/08_quarterly.png', dpi=150); plt.close()
print("Chart 8 done")

# ── CHART 9: FTE Distribution ──────────────────────────────────────────────
fig, ax = plt.subplots(figsize=(10, 5))
ftes = [r['fte'] for r in rows]
n, bins, patches = ax.hist(ftes, bins=10, range=(0, 1), color='#8b5cf6', edgecolor='white', linewidth=1.2, alpha=0.8)
ax.set_xlabel('FTE (Full-Time Equivalent)'); ax.set_ylabel('Record Count')
ax.set_title('FTE Distribution', fontsize=14, fontweight='bold')
ax.set_xticks([i/10 for i in range(0, 11)])
ax.spines['top'].set_visible(False); ax.spines['right'].set_visible(False)
for i in range(len(bins)-1):
    if n[i] > 0: ax.text((bins[i]+bins[i+1])/2, n[i]+0.3, int(n[i]), ha='center', fontsize=8)
plt.tight_layout(); fig.savefig(f'{OUT}/09_fte_distribution.png', dpi=150); plt.close()
print("Chart 9 done")

# ── CHART 10: Variance Heatmap ─────────────────────────────────────────────
fig, ax = plt.subplots(figsize=(14, 8))
dept_q_var = defaultdict(lambda: defaultdict(float))
dept_q_count = defaultdict(lambda: defaultdict(int))
for r in rows:
    d = r['department_name']; q = r['fiscal_quarter']
    dept_q_var[d][q] += r['variance']
    dept_q_count[d][q] += 1
dept_order = sorted(dept_q_var.keys(), key=lambda d: -abs(sum(dept_q_var[d].values())))
dm = np.zeros((len(dept_order), 4))
for i, d in enumerate(dept_order):
    for j, q in enumerate(qs):
        dm[i][j] = dept_q_var[d].get(q, 0)
im = ax.imshow(dm, cmap='RdYlGn', aspect='auto', vmin=-10000, vmax=10000)
ax.set_xticks(range(4)); ax.set_xticklabels(qs)
ax.set_yticks(range(len(dept_order))); ax.set_yticklabels(dept_order)
for i in range(len(dept_order)):
    for j in range(4):
        val = dm[i][j]
        if val != 0:
            c = 'white' if abs(val) > 5000 else 'black'
            label = f'${val:+.0f}'
            if dept_q_count[dept_order[i]][qs[j]] > 1:
                label += f'\n({dept_q_count[dept_order[i]][qs[j]]} records)'
            ax.text(j, i, label, ha='center', va='center', fontsize=7, color=c, fontweight='bold')
plt.colorbar(im, ax=ax, shrink=0.6).set_label('Variance (USD)', rotation=270, labelpad=15)
ax.set_title('Variance Heatmap: Department x Quarter', fontsize=14, fontweight='bold')
plt.tight_layout(); fig.savefig(f'{OUT}/10_variance_heatmap.png', dpi=150); plt.close()
print("Chart 10 done")

# ── HTML Report ─────────────────────────────────────────────────────────────
total_budget = sum(r['budget_amount'] for r in rows)
total_actual = sum(r['actual_amount'] for r in rows)
total_var = sum(r['variance'] for r in rows)
avg_fte = np.mean([r['fte'] for r in rows])
dept_count = len(set(r['department_name'] for r in rows))

html = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Budget Visualization Report</title>
<style>
*{{margin:0;padding:0;box-sizing:border-box}}
body{{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#f8fafc;color:#1e293b;padding:20px}}
.header{{background:linear-gradient(135deg,#1e40af,#7c3aed);color:#fff;padding:40px;border-radius:16px;margin-bottom:30px}}
.header h1{{font-size:28px;margin-bottom:8px}}
.header p{{opacity:.9;font-size:14px}}
.stats{{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:16px;margin-bottom:30px}}
.stat-card{{background:#fff;border-radius:12px;padding:20px;box-shadow:0 1px 3px rgba(0,0,0,.1);text-align:center}}
.stat-card .num{{font-size:28px;font-weight:700;margin:4px 0}}
.stat-card .label{{font-size:12px;color:#64748b;text-transform:uppercase;letter-spacing:.5px}}
.chart-grid{{display:grid;grid-template-columns:repeat(auto-fit,minmax(600px,1fr));gap:24px}}
.chart-card{{background:#fff;border-radius:12px;padding:16px;box-shadow:0 1px 3px rgba(0,0,0,.1)}}
.chart-card img{{width:100%;height:auto;border-radius:8px}}
.chart-card h3{{margin-bottom:12px;font-size:16px;color:#334155}}
.footer{{text-align:center;padding:30px;color:#94a3b8;font-size:12px}}
</style>
</head>
<body>
<div class="header">
  <h1>Budget Visualization Report</h1>
  <p>{len(rows)} records | 2024 Fiscal Year | USD</p>
</div>
<div class="stats">
  <div class="stat-card"><div class="label">Total Records</div><div class="num" style="color:#3b82f6">{len(rows)}</div></div>
  <div class="stat-card"><div class="label">Total Budget</div><div class="num" style="color:#059669">${total_budget/1000:.1f}K</div></div>
  <div class="stat-card"><div class="label">Total Actual</div><div class="num" style="color:#ea580c">${total_actual/1000:.1f}K</div></div>
  <div class="stat-card"><div class="label">Total Variance</div><div class="num" style="color:{'#16a34a' if total_var<0 else '#dc2626'}">{'+' if total_var>0 else ''}{total_var/1000:.1f}K</div></div>
  <div class="stat-card"><div class="label">Avg FTE</div><div class="num" style="color:#8b5cf6">{avg_fte:.3f}</div></div>
  <div class="stat-card"><div class="label">Departments</div><div class="num" style="color:#f59e0b">{dept_count}</div></div>
</div>
<div class="chart-grid">
  <div class="chart-card"><h3>Budget vs Actual by Department</h3><img src="01_budget_vs_actual_dept.png"></div>
  <div class="chart-card"><h3>Budget Type Distribution</h3><img src="02_budget_type_dist.png"></div>
  <div class="chart-card"><h3>Status & Variance Analysis</h3><img src="03_status_variance.png"></div>
  <div class="chart-card"><h3>Monthly Budget Trend</h3><img src="04_monthly_trend.png"></div>
  <div class="chart-card"><h3>Budget by Project Type</h3><img src="05_project_type.png"></div>
  <div class="chart-card"><h3>Position Level Analysis</h3><img src="06_position_level.png"></div>
  <div class="chart-card"><h3>Top 10 Projects by Budget</h3><img src="07_top_projects.png"></div>
  <div class="chart-card"><h3>Quarterly Budget Overview</h3><img src="08_quarterly.png"></div>
  <div class="chart-card"><h3>FTE Distribution</h3><img src="09_fte_distribution.png"></div>
  <div class="chart-card"><h3>Variance Heatmap (Dept x Quarter)</h3><img src="10_variance_heatmap.png"></div>
</div>
<div class="footer">Generated by AI | headcount_budget_sample.csv</div>
</body>
</html>"""

with open(f'{OUT}/report.html', 'w') as f:
    f.write(html)
print(f"\nHTML Report saved to {OUT}/report.html")
