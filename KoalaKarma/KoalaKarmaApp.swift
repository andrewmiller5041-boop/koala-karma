import SwiftUI
import SwiftData

@main
struct KoalaKarmaApp: App {
    var body: some Scene {
        WindowGroup {
            HomeView()
        }
        .modelContainer(for: LogEntry.self)
    }
}
