import SwiftUI

@main
struct ScuffyApp: App {
    var body: some Scene {
        WindowGroup {
            GameView()
                .ignoresSafeArea()
                .background(Color.scuffyCream)
                .statusBarHidden(false)
        }
    }
}

extension Color {
    /// Crema de la paleta de Scuffy (#F4EDE5).
    static let scuffyCream = Color(red: 0xF4 / 255, green: 0xED / 255, blue: 0xE5 / 255)
}
