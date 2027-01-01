const {test,expect}=require("@playwright/test");
test("health endpoint responds",async({request})=>{const response=await request.get("http://localhost:5000/api/health");expect(response.ok()).toBeTruthy();expect((await response.json()).success).toBe(true);});
test("rejects invalid requirements without calling Gemini",async({request})=>{const response=await request.post("http://localhost:5000/api/generate-test-cases",{data:{requirement:"",selectedTypes:["Positive"]}});expect(response.status()).toBe(400);expect((await response.json()).success).toBe(false);});
