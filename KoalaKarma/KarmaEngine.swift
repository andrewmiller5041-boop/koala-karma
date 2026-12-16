import Foundation

/// All the rules for goals and streaks live here, so they are easy to change.
struct KarmaEngine {
    static let startingGoal = 3
    static let maxGoal = 10

    var calendar: Calendar = .current

    /// Total points per day, keyed by the start of each day in the user's time zone.
    func pointsByDay(_ entries: [LogEntry]) -> [Date: Int] {
        var result: [Date: Int] = [:]
        for entry in entries {
            result[calendar.startOfDay(for: entry.date), default: 0] += entry.points
        }
        return result
    }

    /// Goal rule from the spec: start at 3. The goal goes up by 1 only after
    /// a day where the goal was hit. A missed day keeps the same goal.
    /// Once the goal reaches 10 it stays at 10.
    func goal(for day: Date, startDate: Date, pointsByDay: [Date: Int]) -> Int {
        var goal = Self.startingGoal
        var current = calendar.startOfDay(for: startDate)
        let target = calendar.startOfDay(for: day)

        while current < target && goal < Self.maxGoal {
            if pointsByDay[current, default: 0] >= goal {
                goal += 1
            }
            guard let next = calendar.date(byAdding: .day, value: 1, to: current) else { break }
            current = next
        }
        return goal
    }

    /// Streak rule from the spec: a streak only breaks on a day with zero points.
    /// Today does not count against the streak until it is over (11:59 PM local time).
    func dailyStreak(today: Date, pointsByDay: [Date: Int]) -> Int {
        var day = calendar.startOfDay(for: today)
        if pointsByDay[day, default: 0] == 0 {
            guard let yesterday = calendar.date(byAdding: .day, value: -1, to: day) else { return 0 }
            day = yesterday
        }

        var streak = 0
        while pointsByDay[day, default: 0] > 0 {
            streak += 1
            guard let previous = calendar.date(byAdding: .day, value: -1, to: day) else { break }
            day = previous
        }
        return streak
    }

    /// PLACEHOLDER RULE (still an open question in the spec):
    /// counts consecutive weeks or months with at least one point logged.
    /// Use .weekOfYear for weekly streaks and .month for monthly streaks.
    func periodStreak(_ component: Calendar.Component, today: Date, pointsByDay: [Date: Int]) -> Int {
        var activePeriods = Set<Date>()
        for (day, points) in pointsByDay where points > 0 {
            if let start = calendar.dateInterval(of: component, for: day)?.start {
                activePeriods.insert(start)
            }
        }

        guard var period = calendar.dateInterval(of: component, for: today)?.start else { return 0 }
        if !activePeriods.contains(period) {
            guard let previous = calendar.date(byAdding: component, value: -1, to: period) else { return 0 }
            period = previous
        }

        var streak = 0
        while activePeriods.contains(period) {
            streak += 1
            guard let previous = calendar.date(byAdding: component, value: -1, to: period) else { break }
            period = previous
        }
        return streak
    }
}
