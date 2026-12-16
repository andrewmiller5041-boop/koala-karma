import Foundation
import SwiftData

// MARK: - Categories

enum KarmaCategory: String, CaseIterable, Identifiable {
    case kind = "Kind"
    case healthy = "Healthy"
    case charitable = "Charitable"

    var id: String { rawValue }

    /// SF Symbol name shown next to the category.
    var symbol: String {
        switch self {
        case .kind: return "heart.fill"
        case .healthy: return "leaf.fill"
        case .charitable: return "gift.fill"
        }
    }
}

// MARK: - Actions

struct KarmaAction: Identifiable, Hashable {
    let id: String
    let title: String
    let category: KarmaCategory
    let points: Int
}

/// The built-in list of actions, matching the product spec.
enum ActionCatalog {
    static let all: [KarmaAction] = [
        // Kind (1 point each)
        KarmaAction(id: "compliment", title: "Pay someone a compliment", category: .kind, points: 1),
        KarmaAction(id: "hold-door", title: "Hold a door for someone", category: .kind, points: 1),
        KarmaAction(id: "smile", title: "Smile at someone", category: .kind, points: 1),
        KarmaAction(id: "nice-messages", title: "Be nice in emails and messages", category: .kind, points: 1),
        KarmaAction(id: "chore", title: "Do a chore without being asked", category: .kind, points: 1),
        KarmaAction(id: "hug", title: "Give a loved one a hug", category: .kind, points: 1),
        KarmaAction(id: "check-in", title: "Call or text someone to check in", category: .kind, points: 1),
        KarmaAction(id: "thank-worker", title: "Thank a worker (cashier, driver, server)", category: .kind, points: 1),
        KarmaAction(id: "let-ahead", title: "Let someone go ahead of you in line", category: .kind, points: 1),
        KarmaAction(id: "help-carry", title: "Help someone carry something", category: .kind, points: 1),
        KarmaAction(id: "thank-you-note", title: "Write a thank-you note", category: .kind, points: 1),
        KarmaAction(id: "listen", title: "Really listen to someone", category: .kind, points: 1),

        // Healthy (1 point each)
        KarmaAction(id: "water", title: "Drink a glass of water", category: .healthy, points: 1),
        KarmaAction(id: "walk", title: "Go for a walk", category: .healthy, points: 1),
        KarmaAction(id: "move", title: "Move your body in a way that works for you", category: .healthy, points: 1),
        KarmaAction(id: "fruit-veg", title: "Eat a fruit or vegetable", category: .healthy, points: 1),
        KarmaAction(id: "cook", title: "Cook a meal at home", category: .healthy, points: 1),
        KarmaAction(id: "outside", title: "Spend time outside", category: .healthy, points: 1),
        KarmaAction(id: "breathe", title: "Take a few minutes to breathe or relax", category: .healthy, points: 1),
        KarmaAction(id: "walk-pet", title: "Walk your pet", category: .healthy, points: 1),
        KarmaAction(id: "play-pet", title: "Play with your pet", category: .healthy, points: 1),
        KarmaAction(id: "screen-break", title: "Take a break from screens", category: .healthy, points: 1),
        KarmaAction(id: "bedtime", title: "Go to bed on time", category: .healthy, points: 1),
        KarmaAction(id: "hobby", title: "Spend time on a hobby you enjoy", category: .healthy, points: 1),

        // Charitable
        KarmaAction(id: "donate-money", title: "Donate to charity (any amount)", category: .charitable, points: 5),
        KarmaAction(id: "donate-items", title: "Donate clothes, food or household items", category: .charitable, points: 5),
        KarmaAction(id: "vol-food", title: "Volunteer at a soup kitchen or food bank", category: .charitable, points: 5),
        KarmaAction(id: "vol-school", title: "Volunteer at a school", category: .charitable, points: 5),
        KarmaAction(id: "vol-homeless", title: "Volunteer at a homeless shelter", category: .charitable, points: 5),
        KarmaAction(id: "vol-hospital", title: "Volunteer at a hospital or care home", category: .charitable, points: 5),
        KarmaAction(id: "vol-womens", title: "Volunteer at a women's shelter", category: .charitable, points: 5),
        KarmaAction(id: "blood", title: "Give blood", category: .charitable, points: 5),
        KarmaAction(id: "pay-meal", title: "Pay for someone else's coffee or meal", category: .charitable, points: 2),
        KarmaAction(id: "neighbor", title: "Help a neighbor with an errand", category: .charitable, points: 1),
        KarmaAction(id: "litter", title: "Pick up litter in your community", category: .charitable, points: 1),
        KarmaAction(id: "snack", title: "Give someone in need a snack or water", category: .charitable, points: 1),
    ]

    static func actions(in category: KarmaCategory) -> [KarmaAction] {
        all.filter { $0.category == category }
    }
}

// MARK: - Saved log entries

/// One logged act of kindness, stored on the device with SwiftData.
@Model
final class LogEntry {
    var actionID: String
    var title: String
    var categoryRaw: String
    var points: Int
    var date: Date

    init(action: KarmaAction, date: Date = .now) {
        self.actionID = action.id
        self.title = action.title
        self.categoryRaw = action.category.rawValue
        self.points = action.points
        self.date = date
    }

    var category: KarmaCategory? { KarmaCategory(rawValue: categoryRaw) }
}
