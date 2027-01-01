#version 300 es
precision highp float;
precision highp int;
precision highp usampler2D;
precision highp sampler2D;
uniform usampler2D rows;
uniform sampler2D store;
uniform sampler2D plate_a;
uniform sampler2D plate_b;
uniform vec4 cover_a;
uniform vec4 cover_b;
uniform vec4 bubble;
uniform vec2 size;
out vec4 answer;
vec4 light(float r, float g, float b, float a) { return vec4(r, g, b, a); }
vec4 even(float x) { return vec4(x); }
float lane(vec4 v, uint i) { return v[i]; }
vec4 blend(vec4 a, vec4 b, float t) { return a + (b - a) * t; }
float least(float a, float b) { return min(a, b); }
float most(float a, float b) { return max(a, b); }
float within(float x, float lo, float hi) { return clamp(x, lo, hi); }
float fields_at(uint i) { return texelFetch(store, ivec2(i % 2048u, i / 2048u), 0).r; }
vec4 data_at(uint i) { return texelFetch(store, ivec2(i, 0), 0); }
vec4 screen(vec3 v) {
    vec3 c = clamp(v, 0.0, 1.0);
    vec3 e = mix(c * 12.92, 1.055 * pow(max(c, vec3(1e-6)), vec3(0.4166667)) - 0.055, step(0.0031308, c));
    float n = fract(52.982918 * fract(0.06711056 * gl_FragCoord.x + 0.00583715 * gl_FragCoord.y));
    return vec4(floor(e * 255.0 + n) / 255.0, 1.0);
}struct Pane {
    float ax;
    float bx;
    float cx;
    float ay;
    float by;
    float cy;
    float scale;
    float squeeze;
    uint field;
    uint wide;
    uint high;
    float cells;
    float fuse;
    uint joined;
    float grow;
    float present;
    float body;
    float hide;
    float top_r;
    float top_g;
    float top_b;
    float low_r;
    float low_g;
    float low_b;
    float from_y;
    float to_y;
    float pass_r;
    float pass_g;
    float pass_b;
    float bevel;
    float bend;
    float frost;
    float slip_x;
    float slip_y;
    float rim;
    float rim_top;
    float rim_low;
    float rim_side;
    float sheen;
    float line;
    float drop;
    float soft;
    float shade;
    float stain;
    float glow;
    float reach;
};
struct View {
    float x;
    float y;
    float unit;
    uint panes;
    uint first;
    float back_top_r;
    float back_top_g;
    float back_top_b;
    float back_low_r;
    float back_low_g;
    float back_low_b;
    float back;
    float height;
    uint under_wide;
    uint under_high;
    float under_scale;
    uint under_steps;
};
struct Edge {
    float far;
    float nx;
    float ny;
};
struct Ray {
    float x;
    float y;
    float wide;
    vec4 seen;
    vec4 through;
};
const float REACH = 3.0f;
Pane Pane_row(int row) {
    uvec4 t0 = texelFetch(rows, ivec2(0, row), 0);
    uvec4 t1 = texelFetch(rows, ivec2(1, row), 0);
    uvec4 t2 = texelFetch(rows, ivec2(2, row), 0);
    uvec4 t3 = texelFetch(rows, ivec2(3, row), 0);
    uvec4 t4 = texelFetch(rows, ivec2(4, row), 0);
    uvec4 t5 = texelFetch(rows, ivec2(5, row), 0);
    uvec4 t6 = texelFetch(rows, ivec2(6, row), 0);
    uvec4 t7 = texelFetch(rows, ivec2(7, row), 0);
    uvec4 t8 = texelFetch(rows, ivec2(8, row), 0);
    uvec4 t9 = texelFetch(rows, ivec2(9, row), 0);
    uvec4 t10 = texelFetch(rows, ivec2(10, row), 0);
    uvec4 t11 = texelFetch(rows, ivec2(11, row), 0);
    return Pane(uintBitsToFloat(t0[0]), uintBitsToFloat(t0[1]), uintBitsToFloat(t0[2]), uintBitsToFloat(t0[3]), uintBitsToFloat(t1[0]), uintBitsToFloat(t1[1]), uintBitsToFloat(t1[2]), uintBitsToFloat(t1[3]), t2[0], t2[1], t2[2], uintBitsToFloat(t2[3]), uintBitsToFloat(t3[0]), t3[1], uintBitsToFloat(t3[2]), uintBitsToFloat(t3[3]), uintBitsToFloat(t4[0]), uintBitsToFloat(t4[1]), uintBitsToFloat(t4[2]), uintBitsToFloat(t4[3]), uintBitsToFloat(t5[0]), uintBitsToFloat(t5[1]), uintBitsToFloat(t5[2]), uintBitsToFloat(t5[3]), uintBitsToFloat(t6[0]), uintBitsToFloat(t6[1]), uintBitsToFloat(t6[2]), uintBitsToFloat(t6[3]), uintBitsToFloat(t7[0]), uintBitsToFloat(t7[1]), uintBitsToFloat(t7[2]), uintBitsToFloat(t7[3]), uintBitsToFloat(t8[0]), uintBitsToFloat(t8[1]), uintBitsToFloat(t8[2]), uintBitsToFloat(t8[3]), uintBitsToFloat(t9[0]), uintBitsToFloat(t9[1]), uintBitsToFloat(t9[2]), uintBitsToFloat(t9[3]), uintBitsToFloat(t10[0]), uintBitsToFloat(t10[1]), uintBitsToFloat(t10[2]), uintBitsToFloat(t10[3]), uintBitsToFloat(t11[0]), uintBitsToFloat(t11[1]));
}
View View_row(int row) {
    uvec4 t0 = texelFetch(rows, ivec2(0, row), 0);
    uvec4 t1 = texelFetch(rows, ivec2(1, row), 0);
    uvec4 t2 = texelFetch(rows, ivec2(2, row), 0);
    uvec4 t3 = texelFetch(rows, ivec2(3, row), 0);
    uvec4 t4 = texelFetch(rows, ivec2(4, row), 0);
    return View(uintBitsToFloat(t0[0]), uintBitsToFloat(t0[1]), uintBitsToFloat(t0[2]), t0[3], t1[0], uintBitsToFloat(t1[1]), uintBitsToFloat(t1[2]), uintBitsToFloat(t1[3]), uintBitsToFloat(t2[0]), uintBitsToFloat(t2[1]), uintBitsToFloat(t2[2]), uintBitsToFloat(t2[3]), uintBitsToFloat(t3[0]), t3[1], t3[2], uintBitsToFloat(t3[3]), t4[0]);
}
Edge Edge_row(int row) {
    uvec4 t0 = texelFetch(rows, ivec2(0, row), 0);
    return Edge(uintBitsToFloat(t0[0]), uintBitsToFloat(t0[1]), uintBitsToFloat(t0[2]));
}
Edge edge_at(Pane p, float x, float y);
float least_far(Pane p, float x, float y);
float joined_share(float a, float b, float k);
float joined_far(float a, float b, float k);
float covered(float far, float half_);
vec4 glass_pixel(View view, float px, float py);
Pane panes_at(uint i);
vec4 back_light(View view, float x, float y, float wide);
Pane mix_panes(Pane a, Pane b, float t);
Ray through_sheet(Ray ray, Pane p, Edge e, float below);
Edge edge_at(Pane p, float x, float y) {
    float u = (((p.ax * x) + (p.bx * y)) + p.cx);
    float v = (((p.ay * x) + (p.by * y)) + p.cy);
    float last_u = (float(p.wide) - 1.5f);
    float last_v = (float(p.high) - 1.5f);
    float iu = within(u, 1.5f, last_u);
    float iv = within(v, 1.5f, last_v);
    float ku = floor(iu);
    float kv = floor(iv);
    float fu = ((iu - ku) - 0.5f);
    float fv = ((iv - kv) - 0.5f);
    float a0 = ((0.5f * (0.5f - fu)) * (0.5f - fu));
    float a1 = (0.75f - (fu * fu));
    float a2 = ((0.5f * (0.5f + fu)) * (0.5f + fu));
    float b0 = ((0.5f * (0.5f - fv)) * (0.5f - fv));
    float b1 = (0.75f - (fv * fv));
    float b2 = ((0.5f * (0.5f + fv)) * (0.5f + fv));
    uint at = (((p.field + ((uint(kv) - 1u) * p.wide)) + uint(ku)) - 1u);
    uint r0 = uint(at);
    uint r1 = uint((at + p.wide));
    uint r2 = uint(((at + p.wide) + p.wide));
    float f00 = fields_at(r0);
    float f01 = fields_at((r0 + 1u));
    float f02 = fields_at((r0 + 2u));
    float f10 = fields_at(r1);
    float f11 = fields_at((r1 + 1u));
    float f12 = fields_at((r1 + 2u));
    float f20 = fields_at(r2);
    float f21 = fields_at((r2 + 1u));
    float f22 = fields_at((r2 + 2u));
    float h0 = (((a0 * f00) + (a1 * f01)) + (a2 * f02));
    float h1 = (((a0 * f10) + (a1 * f11)) + (a2 * f12));
    float h2 = (((a0 * f20) + (a1 * f21)) + (a2 * f22));
    float d0 = ((((fu - 0.5f) * f00) - ((2.0f * fu) * f01)) + ((fu + 0.5f) * f02));
    float d1 = ((((fu - 0.5f) * f10) - ((2.0f * fu) * f11)) + ((fu + 0.5f) * f12));
    float d2 = ((((fu - 0.5f) * f20) - ((2.0f * fu) * f21)) + ((fu + 0.5f) * f22));
    float gu = (((b0 * d0) + (b1 * d1)) + (b2 * d2));
    float gv = ((((fv - 0.5f) * h0) - ((2.0f * fv) * h1)) + ((fv + 0.5f) * h2));
    float ou = (u - iu);
    float ov = (v - iv);
    float out_ = (sqrt(((ou * ou) + (ov * ov))) / p.cells);
    float gx = ((p.ax * gu) + (p.ay * gv));
    float gy = ((p.bx * gu) + (p.by * gv));
    float len = most(sqrt(((gx * gx) + (gy * gy))), 0.000001f);
    float scale = within((1.0f / len), p.squeeze, p.scale);
    return Edge(((((((b0 * h0) + (b1 * h1)) + (b2 * h2)) + out_) * scale) - p.grow), (gx / len), (gy / len));
}
float least_far(Pane p, float x, float y) {
    float u = (((p.ax * x) + (p.bx * y)) + p.cx);
    float v = (((p.ay * x) + (p.by * y)) + p.cy);
    float ou = most((0.0f - u), (u - float(p.wide)));
    float ov = most((0.0f - v), (v - float(p.high)));
    float out_ = (most(ou, ov) / p.cells);
    if (out_ <= 0.0f) {
        return 0.0f;
    }
    return ((((((REACH + out_) - (2.0f / p.cells)) * p.squeeze) - p.grow) - p.fuse) - abs(p.drop));
}
float joined_share(float a, float b, float k) {
    float h = most((k - abs((a - b))), 0.0f);
    float n = ((0.5f * h) / most(k, 0.0001f));
    return ((a < b) ? n : (1.0f - n));
}
float joined_far(float a, float b, float k) {
    float h = most((k - abs((a - b))), 0.0f);
    return (least(a, b) - (((0.25f * h) * h) / most(k, 0.0001f)));
}
float covered(float far, float half_) {
    float t = within((0.5f - (far / (2.0f * half_))), 0.0f, 1.0f);
    return ((t * t) * (3.0f - (2.0f * t)));
}
vec4 glass_pixel(View view, float px, float py) {
    Ray ray = Ray((view.x + (px * view.unit)), (view.y + (py * view.unit)), (view.unit * 0.75f), even(0.0f), even(1.0f));
    uint left = view.panes;
    while (left > 0u) {
        left = (left - 1u);
        uint i = (view.first + left);
        Pane p = panes_at(uint(i));
        bool clear = ((p.glow <= 0.0f) && (least_far(p, ray.x, ray.y) > (REACH - 0.2f)));
        uint next = left;
        bool on = (left > 0u);
        while (on && clear) {
            Pane q = panes_at(uint(((view.first + next) - 1u)));
            if (q.joined == 0u) {
                on = false;
            } else {
                clear = ((q.glow <= 0.0f) && (least_far(q, ray.x, ray.y) > (REACH - 0.2f)));
                next = (next - 1u);
                on = (next > 0u);
            }
        }
        if (clear) {
            left = next;
        } else {
            Edge e = edge_at(p, ray.x, ray.y);
            float below = edge_at(p, ray.x, (ray.y - p.drop)).far;
            bool more = (left > 0u);
            while (more) {
                Pane q = panes_at(uint(((view.first + left) - 1u)));
                if (q.joined == 0u) {
                    more = false;
                } else {
                    Edge f = edge_at(q, ray.x, ray.y);
                    float share = joined_share(e.far, f.far, q.fuse);
                    e = Edge(joined_far(e.far, f.far, q.fuse), mix(e.nx, f.nx, share), mix(e.ny, f.ny, share));
                    below = joined_far(below, edge_at(q, ray.x, (ray.y - p.drop)).far, q.fuse);
                    p = mix_panes(p, q, share);
                    left = (left - 1u);
                    more = (left > 0u);
                }
            }
            ray = through_sheet(ray, p, e, below);
        }
    }
    vec4 behind = back_light(view, ray.x, ray.y, ray.wide);
    vec4 sum = (ray.seen + (ray.through * behind));
    float through = (((lane(ray.through, 0u) + lane(ray.through, 1u)) + lane(ray.through, 2u)) / 3.0f);
    float bright = most(lane(sum, 0u), most(lane(sum, 1u), lane(sum, 2u)));
    float solid = most((1.0f - (through * (1.0f - lane(behind, 3u)))), bright);
    return light(lane(sum, 0u), lane(sum, 1u), lane(sum, 2u), within(solid, 0.0f, 1.0f));
}
Pane mix_panes(Pane a, Pane b, float t) {
    Pane p = a;
    p.body = mix(a.body, b.body, t);
    p.hide = mix(a.hide, b.hide, t);
    p.top_r = mix(a.top_r, b.top_r, t);
    p.top_g = mix(a.top_g, b.top_g, t);
    p.top_b = mix(a.top_b, b.top_b, t);
    p.low_r = mix(a.low_r, b.low_r, t);
    p.low_g = mix(a.low_g, b.low_g, t);
    p.low_b = mix(a.low_b, b.low_b, t);
    p.pass_r = mix(a.pass_r, b.pass_r, t);
    p.pass_g = mix(a.pass_g, b.pass_g, t);
    p.pass_b = mix(a.pass_b, b.pass_b, t);
    p.from_y = mix(a.from_y, b.from_y, t);
    p.to_y = mix(a.to_y, b.to_y, t);
    p.present = mix(a.present, b.present, t);
    p.glow = mix(a.glow, b.glow, t);
    return p;
}
Ray through_sheet(Ray ray, Pane p, Edge e, float below) {
    Ray out_ = ray;
    float far = e.far;
    if (((far > (REACH - 0.2f)) && (below > (REACH - 0.2f))) && (p.glow <= 0.0f)) {
        return out_;
    }
    float inside = (covered(far, ray.wide) * p.present);
    float t = within(((ray.y - p.from_y) / most((p.to_y - p.from_y), 0.001f)), 0.0f, 1.0f);
    vec4 color = light(mix(p.top_r, p.low_r, t), mix(p.top_g, p.low_g, t), mix(p.top_b, p.low_b, t), 1.0f);
    float shadow = (p.shade * covered(below, p.soft));
    float line_wide = most(0.05f, (ray.wide * 0.9f));
    float line = (p.line * covered((abs((far - line_wide)) - (line_wide * 0.5f)), line_wide));
    float dark = ((1.0f - ((1.0f - shadow) * (1.0f - line))) * p.present);
    vec4 shade = (even(1.0f) - ((even(1.0f) - (color * even(p.stain))) * even(dark)));
    float depth = within((0.0f - (far / p.bevel)), 0.0f, 1.0f);
    float u = (1.0f - depth);
    float lens = ((((p.bend * u) * u) * u) * inside);
    float rim_wide = most(p.rim, (ray.wide * 0.8f));
    float near_rim = (1.0f - within((abs((far + (rim_wide * 0.5f))) / rim_wide), 0.0f, 1.0f));
    float rim = ((near_rim * near_rim) * (3.0f - (2.0f * near_rim)));
    float up = most((0.0f - e.ny), 0.0f);
    float down = most(e.ny, 0.0f);
    float thin = within((p.rim / rim_wide), 0.0f, 1.0f);
    float lit = ((rim * thin) * ((p.rim_side + ((p.rim_top * up) * up)) + ((p.rim_low * down) * down)));
    float sheen = (((p.sheen * u) * u) * ((0.4f + (0.6f * up)) + (0.25f * down)));
    vec4 clear = even((1.0f - p.hide));
    vec4 passes = light(p.pass_r, p.pass_g, p.pass_b, 1.0f);
    vec4 body = (color * even(p.body));
    vec4 bright = blend(color, even(1.0f), 0.45f);
    vec4 adds = (body + (bright * even(((lit * 0.8f) + sheen))));
    vec4 lets = ((clear * passes) * even((1.0f + (lit * 1.2f))));
    vec4 own = even((((p.glow * p.present) * exp((0.0f - (most(far, 0.0f) / p.reach)))) * exp((0.0f - (most(far, 0.0f) / p.reach)))));
    out_.seen = (ray.seen + (ray.through * ((adds * even(inside)) + ((color * own) * even((1.0f - (inside * 0.4f)))))));
    out_.through = (ray.through * ((lets * even(inside)) + (shade * even((1.0f - inside)))));
    float thick = (sqrt(within((1.0f - (u * u)), 0.0f, 1.0f)) * inside);
    out_.x = ((ray.x - (e.nx * lens)) - (p.slip_x * thick));
    out_.y = ((ray.y - (e.ny * lens)) - (p.slip_y * thick));
    out_.wide = (ray.wide + ((p.frost * inside) * (1.0f + u)));
    return out_;
}
Pane panes_at(uint i) { return Pane_row(int(i) + 1); }
vec4 plate(sampler2D from, vec4 cover, float x, float y, float wide) {
    vec2 uv = vec2(x, y) * cover.xy + cover.zw;
    float many = wide * cover.y * float(textureSize(from, 0).y);
    float lod = log2(max(many / 0.75, 1.0));
    if (lod < 1.0) return vec4(textureLod(from, uv, lod).rgb, 1.0);
    // One look into a small picture shows its squares. Nine around it, weighed as a hill, do not.
    vec2 far = 0.8 * many / vec2(textureSize(from, 0));
    lod = max(lod - 0.6, 0.0);
    vec3 sum = vec3(0.0);
    for (int i = 0; i < 9; i++) {
        vec2 at = vec2(i % 3 - 1, i / 3 - 1);
        sum += textureLod(from, uv + at * far, lod).rgb * (2.0 - abs(at.x)) * (2.0 - abs(at.y));
    }
    return vec4(sum / 16.0, 1.0);
}
vec4 back_light(View view, float x, float y, float wide) {
    if (cover_a.x == 0.0) {
        float t = clamp(y / view.height, 0.0, 1.0);
        return vec4(mix(vec3(view.back_top_r, view.back_top_g, view.back_top_b), vec3(view.back_low_r, view.back_low_g, view.back_low_b), t), 1.0) * view.back;
    }
    float far = length(vec2(x, y) - bubble.xy) - bubble.z;
    float part = clamp(0.5 - far / (2.0 * view.unit), 0.0, 1.0);
    if (bubble.z <= 0.0 || part <= 0.0) return plate(plate_a, cover_a, x, y, wide);
    if (part >= 1.0) return plate(plate_b, cover_b, x, y, wide);
    return mix(plate(plate_a, cover_a, x, y, wide), plate(plate_b, cover_b, x, y, wide), part);
}void main() {
    vec4 v = glass_pixel(View_row(0), gl_FragCoord.x, size.y - gl_FragCoord.y);
    answer = screen(v.rgb);
}