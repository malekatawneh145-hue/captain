// كان سكربت مدمج بـ index.html (انفصل لحتى نشيل unsafe-inline من الـ CSP)
const oc=window.confirm.bind(window);
window.confirm=m=>/^\s*(قبول|وصلت|بدء|إنهاء)/.test(m)?true:oc(m);
