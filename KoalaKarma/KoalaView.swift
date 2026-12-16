import SwiftUI

/// A simple original koala drawn with shapes.
/// `progress` runs from 0 (no points yet today) to 1 (goal reached).
struct KoalaView: View {
    var progress: Double

    private let fur = Color(red: 0.62, green: 0.65, blue: 0.70)
    private let innerEar = Color(red: 0.96, green: 0.80, blue: 0.84)
    private let face = Color(red: 0.78, green: 0.80, blue: 0.84)
    private let dark = Color(red: 0.20, green: 0.20, blue: 0.24)

    var body: some View {
        ZStack {
            // Glow behind the koala: brighter and bigger as progress grows.
            Circle()
                .fill(
                    RadialGradient(
                        colors: [Color.yellow.opacity(0.15 + 0.7 * progress), .clear],
                        center: .center, startRadius: 10, endRadius: 170
                    )
                )
                .frame(width: 340, height: 340)
                .scaleEffect(0.85 + 0.25 * progress)

            // Ears
            ear.offset(x: -78, y: -55)
            ear.offset(x: 78, y: -55)

            // Head
            Circle().fill(fur).frame(width: 170, height: 160)
            Ellipse().fill(face).frame(width: 120, height: 100).offset(y: 18)

            // Eyes: closed and sleepy at zero points, open once kindness starts.
            HStack(spacing: 52) { eye; eye }.offset(y: -12)

            // Nose
            Ellipse().fill(dark).frame(width: 40, height: 48).offset(y: 14)

            // Blushing cheeks appear halfway to the goal.
            HStack(spacing: 92) { cheek; cheek }
                .offset(y: 28)
                .opacity(progress >= 0.5 ? 1 : 0)

            // Mouth: flat when calm, a big smile at the goal.
            Smile(curve: 0.1 + 0.9 * progress)
                .stroke(dark, style: StrokeStyle(lineWidth: 4, lineCap: .round))
                .frame(width: 30 + 16 * progress, height: 16)
                .offset(y: 52)
        }
        .frame(width: 300, height: 300)
        .animation(.spring(response: 0.5, dampingFraction: 0.6), value: progress)
        .accessibilityElement()
        .accessibilityLabel(accessibilityMood)
    }

    private var ear: some View {
        ZStack {
            Circle().fill(fur).frame(width: 80, height: 80)
            Circle().fill(innerEar).frame(width: 46, height: 46)
        }
    }

    @ViewBuilder private var eye: some View {
        if progress == 0 {
            Capsule().fill(dark).frame(width: 16, height: 4)
        } else {
            Circle().fill(dark).frame(width: 14, height: 14)
        }
    }

    private var cheek: some View {
        Circle().fill(innerEar.opacity(0.9)).frame(width: 18, height: 18)
    }

    private var accessibilityMood: String {
        switch progress {
        case 0: return "Koala is resting"
        case ..<0.5: return "Koala is smiling"
        case ..<1: return "Koala is happy"
        default: return "Koala is beaming"
        }
    }
}

/// A curved line used for the koala's mouth. Animates smoothly between moods.
struct Smile: Shape {
    var curve: CGFloat

    var animatableData: CGFloat {
        get { curve }
        set { curve = newValue }
    }

    func path(in rect: CGRect) -> Path {
        var path = Path()
        path.move(to: CGPoint(x: rect.minX, y: rect.minY))
        path.addQuadCurve(
            to: CGPoint(x: rect.maxX, y: rect.minY),
            control: CGPoint(x: rect.midX, y: rect.minY + rect.height * 2 * curve)
        )
        return path
    }
}

#Preview {
    VStack {
        KoalaView(progress: 0)
        KoalaView(progress: 1)
    }
}
