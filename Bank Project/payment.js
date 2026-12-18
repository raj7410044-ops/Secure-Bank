// Payment Plan Section
const params=new URLSearchParams(window.location.search);

const plan=params.get("plan");

const planName=document.getElementById("planName");
const planPrice=document.getElementById("planPrice");

if (plan=="Silver")
{
    planName.textContent="Silver Plan";
    planPrice.textContent="₹99 / Month";
}
else if(plan=="Gold")
{
    planName.textContent="Gold Plan";
    planPrice.textContent="₹299 / Month";
}
else if(plan=="Platinum")
{
    planName.textContent="Platinum Plan";
    planPrice.textContent="₹599 / Month";
}
else
{
    planName.textContent="Silver Plan";
    planPrice.textContent="₹99 / Month";
}