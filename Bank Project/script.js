// QUESTIONS START
const faqs=document.querySelectorAll(".faq-item")
faqs.forEach(faq=>
{
    const question= faq.querySelector(".faq-question");
    question.addEventListener("click",()=>
    {
        faqs.forEach(item=>
        {
            if(item!==faq)
            {
                item.querySelector(".faq-answer").style.maxHeight=null;
                item.querySelector(".arrow").style.transform="rotate(0deg)";
            }
        }
        );
        const answer=faq.querySelector(".faq-answer");
        const arrow=faq.querySelector(".arrow");

        if(answer.style.maxHeight)
        {
            answer.style.maxHeight=null;
            arrow.style.transform="rotate(0deg)";
        }
        else
        {
            answer.style.maxHeight=answer.scrollHeight+"px";
            arrow.style.transform="rotate(180deg)";
        }
    });
}
);
// QUESTIONS END
// UPPER ARROW START
const topBtn=document.getElementById("topBtn");
window.onscroll=function()
{
    if(document.documentElement.scrollTop>300)
    {
        topBtn.style.display="block";
    }
    else
    {
        topBtn.style.display="none";
    }
};
topBtn.onclick=function()
{
    window.scrollTo(
        {
            top:0,
            behavior:"smooth"
        }
    );
};
// UPPER ARROW END
