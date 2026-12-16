import Foundation
import UserNotifications

/// Local notifications only. No server needed.
///
/// iOS cannot check "is the user under their goal?" at the moment a
/// notification fires, so the app schedules one 5 PM nudge for each of the
/// next 7 days. When the user hits today's goal, today's nudge is removed.
/// Every time the app opens, the schedule is rebuilt.
enum NotificationManager {
    private static let center = UNUserNotificationCenter.current()
    private static let daysAhead = 7

    private static let nudgeMessages = [
        "There's still time to spread some kindness today!",
        "Your koala is cheering for you. A few more kind acts to go!",
        "The day's not over yet. Let's make your koala glow!",
        "One small kind thing can brighten someone's day, including yours!",
    ]

    static func requestPermission() async -> Bool {
        (try? await center.requestAuthorization(options: [.alert, .sound, .badge])) ?? false
    }

    /// Rebuilds all scheduled reminders based on today's progress and the user's settings.
    static func refresh(goalMetToday: Bool, nudgesOn: Bool, promptsOn: Bool, calendar: Calendar = .current) {
        center.removePendingNotificationRequests(withIdentifiers: allIdentifiers(calendar: calendar))

        for offset in 0..<daysAhead {
            guard let day = calendar.date(byAdding: .day, value: offset, to: .now) else { continue }

            // 5 PM goal nudge, skipped today if the goal is already met.
            if nudgesOn && !(offset == 0 && goalMetToday) {
                schedule(
                    id: identifier("nudge", day, calendar),
                    title: "Koala's cheering for you!",
                    body: nudgeMessages.randomElement() ?? nudgeMessages[0],
                    day: day, hour: 17, calendar: calendar
                )
            }

            // One friendly kindness idea each morning.
            if promptsOn, let idea = ActionCatalog.all.randomElement() {
                schedule(
                    id: identifier("prompt", day, calendar),
                    title: "Today's kindness idea",
                    body: idea.title,
                    day: day, hour: 11, calendar: calendar
                )
            }
        }
    }

    // MARK: - Helpers

    private static func schedule(id: String, title: String, body: String, day: Date, hour: Int, calendar: Calendar) {
        var components = calendar.dateComponents([.year, .month, .day], from: day)
        components.hour = hour
        components.minute = 0

        // Don't schedule a time that has already passed today.
        if let fireDate = calendar.date(from: components), fireDate <= .now { return }

        let content = UNMutableNotificationContent()
        content.title = title
        content.body = body
        content.sound = .default

        let trigger = UNCalendarNotificationTrigger(dateMatching: components, repeats: false)
        center.add(UNNotificationRequest(identifier: id, content: content, trigger: trigger))
    }

    private static func identifier(_ prefix: String, _ day: Date, _ calendar: Calendar) -> String {
        let c = calendar.dateComponents([.year, .month, .day], from: day)
        return "\(prefix)-\(c.year ?? 0)-\(c.month ?? 0)-\(c.day ?? 0)"
    }

    private static func allIdentifiers(calendar: Calendar) -> [String] {
        (0..<daysAhead).flatMap { offset -> [String] in
            guard let day = calendar.date(byAdding: .day, value: offset, to: .now) else { return [] }
            return [identifier("nudge", day, calendar), identifier("prompt", day, calendar)]
        }
    }
}
