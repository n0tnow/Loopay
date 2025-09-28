# C:\Loopay\seed_via_deployer.py
import sys
from pathlib import Path

# deploy.py yolunu PYTHONPATH'e ekle
proj = Path(r"C:\Loopay\contracts\smart_contracts")
sys.path.insert(0, str(proj))

from deploy import LoopayDeployer  # deploy.py içindeki sınıf

def main():
    d = LoopayDeployer()
    if d.app_id is None:
        # app zaten deploy'lu; deploy.py sınıfı bunu kullanacak şekilde yazılmadıysa,
        # mevcut app_id'yi elle set edebilirsin:
        d.app_id = 1292
        # app adresini de hesapla:
        from algosdk import logic
        d.app_address = logic.get_application_address(d.app_id)

    print(f"Using App ID: {d.app_id}")
    print(f"App Address: {d.app_address}")

    # Sadece kutuları oluşturacak akış:
    # (deploy.py'de bu çağrılar zaten doğru box key ve selector ile hizalı)
    providers = d.register_providers()      # provider_0/1/2 kutuları
    d.link_user_bills(providers)           # link_<user><pid> kutusu
    d.demo_set_savings_asa()               # savings_<user> kutusu (opsiyonel)

    print("Seeding done.")

if __name__ == "__main__":
    main()
