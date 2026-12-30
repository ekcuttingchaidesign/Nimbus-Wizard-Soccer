-- The basket multiplier: every basket makes it jump one higher, with a spring and a burst of lines.
type Pop = { font: Font?, ink: Paint, line: Paint, size: Vector, clock: number, count: number, scale: number, speed: number, since: number }

function init(self: Pop, context: Context): boolean
    self.font = context:font('Inter')
    return self.font ~= nil
end

function resize(self: Pop, size: Vector)
    self.size = size
end

function advance(self: Pop, seconds: number): boolean
    self.clock += seconds
    self.since += seconds
    local wanted = 1 + math.floor(self.clock / 0.8) % 5
    if wanted ~= self.count then
        self.count = wanted
        self.speed += 14 -- the hit
        self.since = 0
    end
    self.speed += ((1 - self.scale) * 260 - self.speed * 13) * seconds
    self.scale += self.speed * seconds
    return true
end

function draw(self: Pop, renderer: Renderer)
    local text = Text.new()
    text:append('x' .. self.count, { font = self.font :: Font, size = 150, paint = self.ink })
    local min, max = text:bounds()
    local middle = Mat2D.withTranslation(self.size.x / 2, self.size.y / 2)
    renderer:save()
    renderer:transform(middle * Mat2D.withScale(self.scale) * Mat2D.withTranslation(-(min.x + max.x) / 2, -(min.y + max.y) / 2))
    text:draw(renderer)
    renderer:restore()
    local t = math.min(1, self.since / 0.35)
    if t < 1 then
        local out = 1 - (1 - t) ^ 3
        local burst = Path.new()
        for i = 0, 11 do
            local a = i / 12 * math.pi * 2
            local from, to = 115 + out * 55, 125 + out * 75
            burst:moveTo(Vector.xy(self.size.x / 2 + math.cos(a) * from, self.size.y / 2 + math.sin(a) * from))
            burst:lineTo(Vector.xy(self.size.x / 2 + math.cos(a) * to, self.size.y / 2 + math.sin(a) * to))
        end
        self.line.thickness = 9 * (1 - t)
        renderer:drawPath(burst, self.line)
    end
end

return function(): Layout<Pop>
    return {
        init = init, resize = resize, advance = advance, draw = draw,
        font = nil, size = Vector.xy(420, 420), clock = 0, count = 1, scale = 1, speed = 0, since = 9,
        ink = Paint.with({ style = 'fill', color = 0xFF211E1B }),
        line = Paint.with({ style = 'stroke', color = 0xFF1F3DFF, thickness = 9, cap = 'round' }),
    }
end
