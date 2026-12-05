# All numbers are HYPOTHESES for MOROZA, not results.
WEEKS_PER_MONTH = 52/12
RENT_WEEK = 140.0          # €/week avg (LT market listings 110-250)
UTIL = 0.80                # share of listed cars in an active deal
SHARE_RTO = 0.30           # of active deals that are rent-to-own
RENT_FEE = 0.03            # platform fee on rent payments routed via MOROZA
RTO_FEE = 0.02             # fee on rent-to-own payments
SALES_PER_100_CARS = 2     # car sales closed via platform / month per 100 listed cars
SALE_FEE = 99.0            # fixed success fee per sale
PAY_COST_PER_CAR = 1.0     # €/active car/month platform-side payment costs
PROMO_PER_100 = 60.0       # €/month promotion revenue per 100 cars
# subscription mix: cars by plan share and avg fleet size
plans = {  # name: (price €/mo, avg cars per fleet, share of cars)
 "START": (0, 4, 0.20),
 "PRO": (49, 15, 0.45),
 "BUSINESS": (149, 60, 0.35),
}
def scenario(cars, fixed):
    active = cars*UTIL
    gmv_month = active*RENT_WEEK*WEEKS_PER_MONTH
    rto = gmv_month*SHARE_RTO*RTO_FEE
    rent = gmv_month*(1-SHARE_RTO)*RENT_FEE
    subs = 0; fleets = 0
    for p,(price,size,share) in plans.items():
        n = cars*share/size; fleets += n; subs += n*price
    sales = cars/100*SALES_PER_100_CARS*SALE_FEE
    promo = cars/100*PROMO_PER_100
    rev = rent+rto+subs+sales+promo
    var = active*PAY_COST_PER_CAR
    profit = rev-var-fixed
    return dict(cars=cars,fleets=round(fleets,1),gmv=round(gmv_month),rent=round(rent),rto=round(rto),subs=round(subs),sales=round(sales),promo=round(promo),revenue=round(rev),var=round(var),fixed=fixed,profit=round(profit),arpu_fleet=round(rev/fleets,1),rev_per_car=round(rev/cars,2))
for c,f in [(100,700),(500,2600),(1000,6200)]:
    print(scenario(c,f))
# break-even cars at fixed 700 / 2600
r = scenario(100,0)["revenue"]/100 - UTIL*PAY_COST_PER_CAR
print("contribution per listed car/mo", round(r,2))
for f in (700,2600,6200): print("break-even cars for fixed",f, round(f/r))
# LTV fleet (PRO): monthly rev per PRO fleet with 15 cars
c=15; act=c*UTIL; g=act*RENT_WEEK*WEEKS_PER_MONTH
m = 49 + g*((1-SHARE_RTO)*RENT_FEE+SHARE_RTO*RTO_FEE) + c/100*(PROMO_PER_100+SALES_PER_100_CARS*SALE_FEE) - act*PAY_COST_PER_CAR
churn=0.04
print("PRO fleet monthly contribution",round(m,1),"LTV(4% churn)",round(m/churn))
# per deal economics: 1 rent deal 12 weeks
d = RENT_WEEK*12
print("rent deal 12w GMV",d,"fee",d*RENT_FEE,"pay cost",round(12/WEEKS_PER_MONTH*PAY_COST_PER_CAR,2))
