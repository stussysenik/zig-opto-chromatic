const std = @import("std");

const WIDTH = 800;
const HEIGHT = 450;
const FRAMES = 60;

const Color = struct {
    r: f32,
    g: f32,
    b: f32,
};

const PALETTE = [_]Color{
    .{ .r = 0.1, .g = 0.1, .b = 0.2 }, // Deep base
    .{ .r = 0.4, .g = 0.2, .b = 0.6 }, // Violet shift
    .{ .r = 0.2, .g = 0.4, .b = 0.8 }, // Blue shift
    .{ .r = 0.8, .g = 0.7, .b = 0.3 }, // Gold peak
};

fn lerpColor(t: f32) Color {
    const clamped = @max(0.0, @min(1.0, t));
    const scaled = clamped * @as(f32, @floatFromInt(PALETTE.len - 1));
    const idx = @as(usize, @intFromFloat(scaled));
    const f = scaled - @as(f32, @floatFromInt(idx));
    
    if (idx >= PALETTE.len - 1) return PALETTE[PALETTE.len - 1];
    
    const c1 = PALETTE[idx];
    const c2 = PALETTE[idx + 1];
    
    return .{
        .r = c1.r + (c2.r - c1.r) * f,
        .g = c1.g + (c2.g - c1.g) * f,
        .b = c1.b + (c2.b - c1.b) * f,
    };
}

// Simple hash-based noise for aerospace plasma effect
fn noise(x: f32, y: f32, z: f32) f32 {
    const ix = @as(i32, @intFromFloat(x));
    const iy = @as(i32, @intFromFloat(y));
    const iz = @as(i32, @intFromFloat(z));
    
    const fx = x - @as(f32, @floatFromInt(ix));
    const fy = y - @as(f32, @floatFromInt(iy));
    const fz = z - @as(f32, @floatFromInt(iz));
    
    _ = fx;
    _ = fy;
    _ = fz;
    
    // Simplified noise grid
    const val = @sin(x * 12.9898 + y * 78.233 + z * 43.123) * 43758.5453;
    return @abs(val - @floor(val));
}

fn fract(x: f32) f32 {
    return x - @floor(x);
}

fn hash(n: f32) f32 {
    return fract(@sin(n) * 43758.5453123);
}

// Layered noise for "Opto-Chromatic" movement
fn fbm(x: f32, y: f32, t: f32) f32 {
    var v: f32 = 0.0;
    var a: f32 = 0.5;
    var shift_x = x;
    var shift_y = y;
    
    for (0..4) |_| {
        v += a * @sin(shift_x * 0.5 + t * 2.0) * @cos(shift_y * 0.5 + t * 1.5);
        shift_x = shift_x * 2.0 + 100.0;
        shift_y = shift_y * 2.0 + 100.0;
        a *= 0.5;
    }
    return v;
}

pub fn main() !void {
    const stdout = std.io.getStdOut().writer();
    var arena = std.heap.ArenaAllocator.init(std.heap.page_allocator);
    defer arena.deinit();

    try std.fs.cwd().makePath("frames");

    for (0..FRAMES) |f| {
        const time = @as(f32, @floatFromInt(f)) / @as(f32, @floatFromInt(FRAMES));
        
        var path_buf: [64]u8 = undefined;
        const filename = try std.fmt.bufPrint(&path_buf, "frames/frame_{d:0>3}.ppm", .{f});
        const file = try std.fs.cwd().createFile(filename, .{});
        defer file.close();
        
        var writer = file.writer();
        
        // PPM Header
        try writer.print("P6\n{d} {d}\n255\n", .{ WIDTH, HEIGHT });
        
        for (0..HEIGHT) |y| {
            for (0..WIDTH) |x| {
                const u = @as(f32, @floatFromInt(x)) / WIDTH;
                const v = @as(f32, @floatFromInt(y)) / HEIGHT;
                
                // Opto-chromatic field calculation
                const n = fbm(u * 5.0, v * 5.0, time * 6.28);
                const val = (n + 1.0) / 2.0;
                
                // Angle dependency simulation (darker at edges)
                const dist = @sqrt((u - 0.5) * (u - 0.5) + (v - 0.5) * (v - 0.5));
                const vign = 1.0 - dist * 1.2;
                
                const col = lerpColor(val);
                
                const ir = @as(u8, @intFromFloat(@max(0, @min(255, col.r * 255.0 * vign))));
                const ig = @as(u8, @intFromFloat(@max(0, @min(255, col.g * 255.0 * vign))));
                const ib = @as(u8, @intFromFloat(@max(0, @min(255, col.b * 255.0 * vign))));
                
                try writer.writeAll(&[_]u8{ ir, ig, ib });
            }
        }
        
        if (f % 10 == 0) try stdout.print("Frame {d} done\n", .{f});
    }
    
    try stdout.print("All frames generated in 'frames/'\n", .{});
}
