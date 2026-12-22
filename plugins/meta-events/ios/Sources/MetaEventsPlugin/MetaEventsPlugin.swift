import Foundation
import UIKit
import Capacitor
import FacebookCore

/// Meta SDK'yı başlatır ve her açılışta "uygulama açıldı" olayını gönderir.
/// Bu olay, Meta'nın uygulama yükleme kampanyalarında yüklemeleri ölçmesini sağlar.
/// Ayarlar Info.plist'te: FacebookAppID, FacebookClientToken, FacebookDisplayName.
@objc(MetaEventsPlugin)
public class MetaEventsPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "MetaEventsPlugin"
    public let jsName = "MetaEvents"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "logEvent", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "logPurchase", returnType: CAPPluginReturnPromise)
    ]

    override public func load() {
        DispatchQueue.main.async {
            ApplicationDelegate.shared.application(UIApplication.shared, didFinishLaunchingWithOptions: nil)
            AppEvents.shared.activateApp()
        }
        NotificationCenter.default.addObserver(self, selector: #selector(aktif),
                                               name: UIApplication.didBecomeActiveNotification, object: nil)
    }

    @objc private func aktif() {
        AppEvents.shared.activateApp()
    }

    @objc func logEvent(_ call: CAPPluginCall) {
        guard let ad = call.getString("name"), !ad.isEmpty else { call.reject("name gerekli"); return }
        AppEvents.shared.logEvent(AppEvents.Name(ad))
        call.resolve()
    }

    @objc func logPurchase(_ call: CAPPluginCall) {
        let tutar = call.getDouble("amount") ?? 0
        let para = call.getString("currency") ?? "TRY"
        AppEvents.shared.logPurchase(amount: tutar, currency: para)
        call.resolve()
    }
}
