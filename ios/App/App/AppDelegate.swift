import UIKit
import Capacitor
import AVFoundation

// iOS 27 uyumu (30 Kasım 2026): uygulama UIScene yaşam döngüsüyle çalışır.
// Sahne kullanan uygulamalarda UIKit applicationDidBecomeActive / WillResignActive /
// DidEnterBackground / WillEnterForeground yöntemlerini ÇAĞIRMAZ; bunların işi SceneDelegate'tedir.
@main
class AppDelegate: UIResponder, UIApplicationDelegate {

    var window: UIWindow?

    func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        // Ses oturumu "playback": iPhone'un sessiz düğmesi zar ve taş seslerini susturmasın; başka uygulamanın müziği de kesilmesin.
        AppDelegate.ayarlaSes()
        // Arama, alarm ya da Siri sesi böldüğünde, kesinti bitince oturumu yeniden aç.
        NotificationCenter.default.addObserver(forName: AVAudioSession.interruptionNotification,
                                               object: AVAudioSession.sharedInstance(), queue: .main) { not in
            guard let deger = not.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt,
                  AVAudioSession.InterruptionType(rawValue: deger) == .ended else { return }
            AppDelegate.ayarlaSes()
        }
        return true
    }

    static func ayarlaSes() {
        do {
            try AVAudioSession.sharedInstance().setCategory(.playback, mode: .default, options: [.mixWithOthers])
            try AVAudioSession.sharedInstance().setActive(true)
        } catch {
            print("Ses oturumu ayarlanamadı: \(error)")
        }
    }

    func application(_ application: UIApplication,
                     configurationForConnecting connectingSceneSession: UISceneSession,
                     options: UIScene.ConnectionOptions) -> UISceneConfiguration {
        let config = UISceneConfiguration(name: "Default Configuration",
                                          sessionRole: connectingSceneSession.role)
        config.delegateClass = SceneDelegate.self
        return config
    }

    // Ekran yönü kilidi (Kit.yon) sunulan pencerelerde de geçerli olsun.
    // Not: iPadOS 26+ yeniden boyutlanan pencerelerde yön kilidini dikkate almaz; düzen her boyuta uyar (fit()).
    func application(_ application: UIApplication, supportedInterfaceOrientationsFor window: UIWindow?) -> UIInterfaceOrientationMask {
        guard let bridgeViewController = window?.rootViewController as? CAPBridgeViewController else {
            return .all
        }
        return bridgeViewController.supportedInterfaceOrientations
    }
}
