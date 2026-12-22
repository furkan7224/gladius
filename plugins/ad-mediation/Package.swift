// swift-tools-version: 5.9
import PackageDescription

// AdMob mediasyonu: Unity Ads + Liftoff Monetize (Vungle) iOS adaptörleri.
// Google'ın resmi SPM paketleri; sürümler etiket commit'ine sabitlendi (Unity 4.22.0.0, Liftoff 7.8.1.0).
let package = Package(
    name: "CapacitorAdMediation",
    platforms: [.iOS(.v15)],
    products: [
        .library(name: "CapacitorAdMediation", targets: ["AdMediation"])
    ],
    dependencies: [
        .package(url: "https://github.com/googleads/googleads-mobile-ios-mediation-unity.git", revision: "85ed786e866d6de9cdb30c9059c36d77bcb76af4"),
        .package(url: "https://github.com/googleads/googleads-mobile-ios-mediation-liftoffmonetize.git", revision: "c99e66c76f0ea2cd087c4aea822cfee21a71ca03")
    ],
    targets: [
        .target(
            name: "AdMediation",
            dependencies: [
                .product(name: "UnityAdapterTarget", package: "googleads-mobile-ios-mediation-unity"),
                .product(name: "LiftoffMonetizeAdapterTarget", package: "googleads-mobile-ios-mediation-liftoffmonetize")
            ],
            path: "ios/Sources/AdMediation")
    ]
)
