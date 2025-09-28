import base64
from algosdk.v2client.algod import AlgodClient
from algosdk.encoding import decode_address

ALGOD_URL   = "http://localhost:4001"
ALGOD_TOKEN = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"

APP_ID   = 1292
APP_ADDR = "W2DJMGZ6X6FTU26WLR4K32IXLM6IGYYCAS4OAVXW5EMNUBUUXIJQZ6EDEI"
ADMIN    = "3UHHLOMIQPPOP7LC6ZQSGFLAA2XEJDX6J5HHP74C5Q4XREUWZ54CX7PZLA"

def itob(u64: int) -> bytes:
    return u64.to_bytes(8, "big")

algod = AlgodClient(ALGOD_TOKEN, ALGOD_URL)

print("== APP INFO ==")
app = algod.application_info(APP_ID)
print("app id:", app["id"])
print("creator:", app["params"]["creator"])
print("global schema:", app["params"]["global-state-schema"])
print("local schema :", app["params"]["local-state-schema"])

print("\n== APP ACCOUNT ==")
acct = algod.account_info(APP_ADDR)
print("balance (uALGO):", acct["amount"])
if acct.get("assets"):
    print("opted-in assets:", [a["asset-id"] for a in acct["assets"]])

print("\n== BOX LIST ==")
boxes = algod.application_boxes(APP_ID, limit=1000)
names = [b["name"] for b in boxes.get("boxes", [])]
print("box count:", len(names))

def b64_to_str(b64s):
    try:
        return base64.b64decode(b64s).decode("utf-8", errors="ignore")
    except Exception:
        return "<binary>"

for n in names[:10]:
    print(" -", b64_to_str(n))

print("\n== READ provider_0 BOX ==")
prov0 = b"provider_" + itob(0)
bx = algod.application_box_by_name(APP_ID, prov0)
print("provider_0 raw (base64):", bx["value"])
print("provider_0 bytes:", base64.b64decode(bx["value"]))

print("\n== READ link_{ADMIN, pid=0} BOX ==")
link_key = b"link_" + decode_address(ADMIN) + itob(0)
try:
    link_bx = algod.application_box_by_name(APP_ID, link_key)
    print("link box size:", len(base64.b64decode(link_bx["value"])))
except Exception as e:
    print("link box not found (maybe not linked yet):", e)
