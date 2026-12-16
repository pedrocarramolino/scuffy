// swift-tools-version: 6.0

import PackageDescription

let package = Package(
    name: "Scuffy",
    platforms: [
        .iOS(.v17),
    ],
    products: [
        // Un proyecto xtool tiene exactamente un producto library: la app.
        .library(
            name: "Scuffy",
            targets: ["Scuffy"]
        ),
    ],
    targets: [
        .target(
            name: "Scuffy"
        ),
    ],
    swiftLanguageModes: [.v5]
)
