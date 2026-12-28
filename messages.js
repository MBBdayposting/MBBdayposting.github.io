'use strict';
/* Ready-made birthday messages.
   To add one, copy a line, change the words inside the quotes, and keep the comma at the end.
   Best length: up to about 180 letters, so the words stay big on the poster. */
const MESSAGES = {
  'For anyone': [
    "May God continue to bless you with good health, joy, and peace. May His love guide you always and His grace surround you in every step of the way.",
    "May the Lord continue to guide your steps, strengthen your faith, and bless you with good health and wisdom. God bless you always!",
    "Thank God for another year of your life! May He fill your days with joy, your heart with peace, and your home with love.",
    "May this new year of your life bring you closer to God. May you see His goodness every day and feel His love in every season.",
    "Today we thank God for you. May He grant you strength for each day, hope for tomorrow, and joy that never fades.",
    "Your life is a blessing to our church family. May the Lord bless you more than you have blessed others. Enjoy your special day!",
    "Another year, another reason to praise God! May His mercies be new to you every morning and His peace stay with you always.",
    "May God answer the prayers of your heart, protect you from harm, and lead you to the beautiful plans He has prepared for you."
  ],
  'Short and simple': [
    "Happy birthday! God bless you always.",
    "Thank God for your life! Enjoy your special day.",
    "Wishing you good health, joy, and God's richest blessings.",
    "May God bless you today and all the days of your life.",
    "We love you and we thank God for you. Happy birthday!",
    "One more year of God's goodness. To Him be the glory!"
  ],
  'Bible verses (KJV)': [
    "“The LORD bless thee, and keep thee: the LORD make his face shine upon thee, and be gracious unto thee.”\nNumbers 6:24-25",
    "“This is the day which the LORD hath made; we will rejoice and be glad in it.”\nPsalm 118:24",
    "“Beloved, I wish above all things that thou mayest prosper and be in health, even as thy soul prospereth.”\n3 John 1:2",
    "“Grant thee according to thine own heart, and fulfil all thy counsel.”\nPsalm 20:4",
    "“Delight thyself also in the LORD; and he shall give thee the desires of thine heart.”\nPsalm 37:4",
    "“So teach us to number our days, that we may apply our hearts unto wisdom.”\nPsalm 90:12",
    "“I will praise thee; for I am fearfully and wonderfully made: marvellous are thy works.”\nPsalm 139:14",
    "“The LORD shall preserve thy going out and thy coming in from this time forth, and even for evermore.”\nPsalm 121:8"
  ],
  'Pastor, elder or church leader': [
    "Thank you for serving God's people with a faithful heart. May the Lord renew your strength, guard your family, and bless your ministry.",
    "May God give you wisdom as you lead, courage as you serve, and joy in seeing lives changed for His kingdom.",
    "Your faith and dedication inspire us all. May the Lord reward your labor of love and keep you strong in His service.",
    "We thank God for a leader who serves with love. May He bless you with good health, peace, and many more years in His work."
  ],
  'Youth': [
    "Keep shining for Jesus! May God guide your dreams, bless your studies, and help you become all that He created you to be.",
    "You are young, loved, and called by God. May you grow in faith, wisdom, and courage as you follow Him each day.",
    "May God lead your plans, protect your heart, and surround you with good friends. The best is yet to come. Enjoy your day!",
    "Dream big, pray hard, and trust God in everything. We are proud of you and we are praying for you!"
  ],
  'Children': [
    "Happy birthday, little one! Jesus loves you very much. May you grow strong, kind, and full of joy.",
    "Hooray, it's your special day! May God bless you with happy days, good health, and a heart that loves Jesus.",
    "You are God's precious gift to your family and our church. May His angels watch over you always!",
    "Keep smiling, keep learning, and keep loving Jesus. We are so happy that God made you!"
  ],
  'Mother or father': [
    "Thank you for your love, your prayers, and your sacrifices. May God bless you with good health and a home always filled with joy.",
    "Your love is a picture of God's love for us. May He give you strength, peace, and many more happy years with your family.",
    "May the Lord repay every sacrifice you have made for your family and fill your heart with peace. We love you!"
  ],
  'Senior members': [
    "Your years are a testimony of God's faithfulness. May He keep you healthy, comfort you daily, and bless you with many more years.",
    "Thank you for being an example of faith and prayer. May the Lord carry you, strengthen you, and give you peace every day.",
    "What a blessing to celebrate your life! May God surround you with the love of your family and the joy of His presence."
  ],
  'Tagalog': [
    "Maligayang kaarawan! Nawa'y patuloy kang pagpalain ng Diyos ng mabuting kalusugan, kagalakan, at kapayapaan.",
    "Salamat sa Diyos sa panibagong taon ng iyong buhay. Nawa'y gabayan ka Niya sa bawat hakbang at ingatan ka sa lahat ng oras.",
    "Isa kang pagpapala sa aming lahat. Nawa'y punuin ng Panginoon ang iyong puso ng pag-ibig, pag-asa, at kagalakan.",
    "Nawa'y sagutin ng Diyos ang iyong mga panalangin at patibayin ang iyong pananampalataya. Pagpalain ka nawa Niya!",
    "Maraming salamat sa iyong tapat na paglilingkod. Nawa'y bigyan ka ng Panginoon ng lakas, karunungan, at mahabang buhay.",
    "Maligayang kaarawan! Mahal ka namin at mahal na mahal ka ng Diyos."
  ],
  'Bisaya': [
    "Malipayong adlaw nga natawhan! Hinaot nga panalanginan ka sa Dios og maayong panglawas, kalipay, ug kalinaw.",
    "Salamat sa Dios sa laing tuig sa imong kinabuhi. Hinaot nga giyahan ka Niya sa matag lakang ug bantayan ka kanunay.",
    "Usa ka ka panalangin kanamong tanan. Hinaot nga pun-on sa Ginoo ang imong kasingkasing sa gugma, paglaom, ug kalipay.",
    "Hinaot nga tubagon sa Dios ang imong mga pag-ampo ug lig-onon ang imong pagtuo. Panalanginan ka sa Ginoo!",
    "Daghang salamat sa imong matinud-anong pag-alagad. Hinaot nga hatagan ka sa Ginoo og kusog, kaalam, ug taas nga kinabuhi.",
    "Malipayong adlaw nga natawhan! Gihigugma ka namo, ug gihigugma ka pag-ayo sa Dios."
  ]
};
