
const fetch = require('https').request;

const url = "https://sxsuqrdtgwoyvfnccdcc.supabase.co/rest/v1/sessions?select=*&limit=1";
const headers = {
    "apikey": "sb_publishable_mlQitsplAeUVaHIpmJDyKg_Nih4rSV-",
    "Authorization": "Bearer sb_publishable_mlQitsplAeUVaHIpmJDyKg_Nih4rSV-"
};

console.log("Checking Supabase tables...");

const req = fetch(url, { headers }, (res) => {
    console.log(`Status Code: ${res.statusCode}`);
    let data = '';

    res.on('data', (chunk) => {
        data += chunk;
    });

    res.on('end', () => {
        console.log("Body:", data);
        if (res.statusCode === 200) {
            console.log("SUCCESS: Tables exist.");
        } else if (res.statusCode === 404 || res.statusCode === 400) {
            console.log("FAILURE: Tables likely do not exist (or 404).");
        }
    });
});

req.on('error', (e) => {
    console.error("Error:", e);
});

req.end();
