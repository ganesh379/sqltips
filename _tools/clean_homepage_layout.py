from pathlib import Path

index_path = Path(r"d:\github apps\sqltips\index.html")
content = index_path.read_text(encoding="utf-8")

# Let's locate the hero title and upgrade it with explicit spans for 100% contrast
old_hero_title = '<h1>Practical SQL. <span class="hero-accent">Better Queries.</span> Smarter Databases.</h1>'
new_hero_title = '<h1 class="sqltips-hero-title"><span class="st-hero-line st-hero-line1">Practical SQL.</span> <span class="st-hero-accent">Better Queries.</span> <span class="st-hero-line st-hero-line2">Smarter Databases.</span></h1>'

if old_hero_title in content:
    content = content.replace(old_hero_title, new_hero_title)
    print("Upgraded hero title markup")

# Find the end of Section F
section_f_end = content.rfind("<!-- SECTION F: NEWSLETTER -->")
if section_f_end != -1:
    after_f = content.find("</section>", section_f_end)
    after_f_end = after_f + len("</section>")
    
    # Find footer start
    footer_start = content.find('<div class="site-footer')
    if footer_start != -1:
        # Replacement between after_f_end and footer_start
        clean_middle = """

        </div>
      </div>
    </article>
  </main>
</div>
</div>
</div>

"""
        content = content[:after_f_end] + clean_middle + content[footer_start:]
        print("Cleaned residual carousel and duplicate sidebar on homepage!")

index_path.write_text(content, encoding="utf-8")
print("index.html updated successfully!")
