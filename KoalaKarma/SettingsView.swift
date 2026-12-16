import SwiftUI

struct SettingsView: View {
    @AppStorage("nudgesOn") private var nudgesOn = true
    @AppStorage("promptsOn") private var promptsOn = true

    /// Called after a setting changes so reminders can be rescheduled.
    var onChange: () -> Void

    var body: some View {
        Form {
            Section {
                Toggle("5 PM goal reminder", isOn: $nudgesOn)
                Toggle("Daily kindness idea (11 AM)", isOn: $promptsOn)
            } footer: {
                Text("The 5 PM reminder only appears when you're still under today's goal.")
            }
        }
        .navigationTitle("Settings")
        .onChange(of: nudgesOn) { _, _ in onChange() }
        .onChange(of: promptsOn) { _, _ in onChange() }
    }
}
